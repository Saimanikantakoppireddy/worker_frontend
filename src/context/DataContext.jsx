import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { isWithinInterval, parseISO } from 'date-fns';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export function DataProvider({ children }) {
    const { user } = useAuth();
    const [data, setData] = useState({ workers: [], attendance: [], payments: [], borrows: [] });
    const [loading, setLoading] = useState(true);

    const refreshData = useCallback(async () => {
        if (!user) {
            setData({ workers: [], attendance: [], payments: [], borrows: [] });
            setLoading(false);
            return;
        }

        try {
            // If worker, the endpoints automatically return only their data based on token
            const [wRes, aRes, pRes, bRes] = await Promise.all([
                user.role === 'Admin' ? api.get('/workers').catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
                api.get('/attendance').catch(() => ({ data: [] })),
                api.get('/payments').catch(() => ({ data: [] })),
                api.get('/borrows').catch(() => ({ data: [] }))
            ]);

            // If user is Worker, we might want their worker profile
            let workersData = wRes.data || [];
            if (user.role === 'Worker' && user.linkedWorkerId) {
                // We actually don't have a single GET /api/workers/:id for worker, 
                // but attendance/borrows come populated with 'worker' object.
                // Let's extract the worker info from the first attendance or borrow record if they exist
                const firstA = aRes.data?.[0];
                const firstB = bRes.data?.[0];
                const firstP = pRes.data?.[0];
                const wObj = (firstA && firstA.worker) || (firstB && firstB.worker) || (firstP && firstP.worker) || user.linkedWorkerId;
                if (typeof wObj === 'object') {
                    workersData = [wObj];
                }
            }

            const transformedWorkers = workersData.map(w => ({
                _mongoId: w._id,
                id: w.workerId,
                name: w.name,
                baseSalaryAmount: w.baseSalary,
                createdAt: w.createdAt,
                userId: null // We don't store userId in worker on backend, we store linkedWorkerId in User
            }));

            const paymentsData = pRes.data || [];
            const transformedPayments = paymentsData.map(p => ({
                id: p._id,
                workerId: p.worker?.workerId,
                fromDate: p.fromDate,
                toDate: p.toDate,
                totalAmount: p.amount,
                paymentDate: p.paidAt,
                grossSalary: p.grossSalary || 0,
                extraShiftAmount: p.extraShiftAmount || 0,
                deductedBorrow: p.deductedBorrow || 0,
            }));

            const isDatePaid = (date, workerId) => {
                const d = new Date(date).getTime();
                return transformedPayments.some(p => {
                    if (p.workerId !== workerId) return false;
                    const pFrom = new Date(p.fromDate).getTime();
                    const pTo = new Date(p.toDate).setHours(23, 59, 59, 999);
                    return d >= pFrom && d <= pTo;
                });
            };

            const transformedAttendance = (aRes.data || []).map(a => {
                const wId = a.worker?.workerId;
                return {
                    id: a._id,
                    workerId: wId,
                    date: a.date,
                    morning: a.morning,
                    afternoon: a.afternoon,
                    extraShift: a.extraShift,
                    extraShiftPay: a.extraShiftPay,
                    isPaid: isDatePaid(a.date, wId)
                };
            });

            const transformedBorrows = (bRes.data || []).map(b => {
                const wId = b.worker?.workerId;
                return {
                    id: b._id,
                    workerId: wId,
                    amount: b.amount,
                    description: b.reason,
                    date: b.date,
                    status: isDatePaid(b.date, wId) ? 'paid' : 'pending'
                };
            });

            setData({
                workers: transformedWorkers,
                attendance: transformedAttendance,
                payments: transformedPayments,
                borrows: transformedBorrows
            });

        } catch (error) {
            console.error("Error fetching data:", error);
            // toast.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        refreshData();
    }, [refreshData]);

    const getWorkerMongoId = (frontendId) => {
        const w = data.workers.find(w => w.id === frontendId);
        return w ? w._mongoId : null;
    };


    // --- WORKER MANAGEMENT ---
    const addWorker = async (worker) => {
        try {
            await api.post('/workers', {
                name: worker.name,
                baseSalary: worker.baseSalaryAmount
            });
            toast.success('Worker added successfully');
            await refreshData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add worker');
        }
    };

    const removeWorker = async (id) => {
        try {
            const mongoId = getWorkerMongoId(id);
            if (!mongoId) throw new Error('Worker not found');
            await api.delete(`/workers/${mongoId}`);
            toast.success('Worker removed successfully');
            await refreshData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to remove worker');
        }
    };

    const updateWorker = async (id, updates) => {
        // In our frontend, this was only used for linking account (userId)
        // userId: updates.userId
        if (updates.userId) {
            try {
                // If it's a link profile request
                // but the current user (worker) has to link their own profile
                await api.post('/workers/link', {
                    workerId: id,
                    name: data.workers.find(w => w.id === id)?.name
                });
                await refreshData();
            } catch (error) {
                console.error(error);
                throw error;
            }
        }
    };

    // --- ATTENDANCE MANAGEMENT ---
    const markAttendance = async (attendanceRecord) => {
        try {
            const mongoId = getWorkerMongoId(attendanceRecord.workerId);
            if (!mongoId) throw new Error('Worker not found');

            await api.post('/attendance/mark', {
                workerId: mongoId,
                date: attendanceRecord.date,
                morning: attendanceRecord.morning || false,
                afternoon: attendanceRecord.afternoon || false,
                extraShift: attendanceRecord.extraShift || false,
                extraShiftPay: Number(attendanceRecord.extraShiftPay || 0)
            });
            toast.success('Attendance marked successfully');
            await refreshData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to mark attendance');
        }
    };

    // --- BORROW MANAGEMENT ---
    const addBorrow = async (borrowRecord) => {
        try {
            const mongoId = getWorkerMongoId(borrowRecord.workerId);
            if (!mongoId) throw new Error('Worker not found');

            await api.post('/borrows', {
                workerId: mongoId,
                amount: borrowRecord.amount,
                reason: borrowRecord.description || '',
                date: borrowRecord.date || new Date().toISOString()
            });
            toast.success('Borrow amount added successfully');
            await refreshData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add borrow');
        }
    };

    const markBorrowAsPaid = (borrowId) => {
        // No-OP: Backend auto-marks borrows as paid when a period overlaps it.
        // We won't use manual mark-as-paid.
    };

    // --- PAYMENT MANAGEMENT ---
    const addPayment = async (paymentRecord, borrowIdsToMarkPaid = []) => {
        try {
            const mongoId = getWorkerMongoId(paymentRecord.workerId);
            if (!mongoId) throw new Error('Worker not found');

            await api.post('/payments/mark-paid', {
                workerId: mongoId,
                fromDate: paymentRecord.fromDate,
                toDate: paymentRecord.toDate,
                amount: paymentRecord.totalAmount || paymentRecord.amount
            });
            toast.success('Salary marked as paid successfully');
            await refreshData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to mark payment');
        }
    };

    // --- GETTERS & LOGIC ---
    const getWorkerById = (id) => data.workers.find(w => w.id === id);
    const getWorkerByUserId = (userId) => {
        // If the user's linkedWorkerId matches a worker's mongoId, OR we just return the first worker loaded for worker role
        if (user?.role === 'Worker') return data.workers[0];
        return null;
    };

    const getWorkerAttendance = (workerId) => data.attendance.filter(a => a.workerId === workerId);

    const getWorkerBorrows = (workerId) => data.borrows.filter(b => b.workerId === workerId);
    const getWorkerPendingBorrows = (workerId) => getWorkerBorrows(workerId).filter(b => b.status === 'pending');
    const getTotalPendingBorrowAmount = (workerId) => {
        return getWorkerPendingBorrows(workerId).reduce((sum, b) => sum + Number(b.amount || 0), 0);
    };

    const getWorkerPayments = (workerId) => data.payments.filter(p => p.workerId === workerId);

    // Calculate salary for a given period
    const calculateSalaryForPeriod = (workerId, fromDate, toDate) => {
        const worker = getWorkerById(workerId);
        if (!worker) return null;

        const from = new Date(fromDate);
        const to = new Date(toDate);
        to.setHours(23, 59, 59, 999);

        const attendanceInRange = data.attendance.filter(a =>
            a.workerId === workerId &&
            !a.isPaid &&
            isWithinInterval(parseISO(a.date), { start: from, end: to })
        );

        let grossSalary = 0;
        let extraShiftAmount = 0;
        let daysPresent = 0;
        let morningPresent = 0;
        let afternoonPresent = 0;

        attendanceInRange.forEach(a => {
            let dayFactor = 0;
            if (a.morning) { dayFactor += 0.5; morningPresent++; }
            if (a.afternoon) { dayFactor += 0.5; afternoonPresent++; }

            daysPresent += dayFactor;
            grossSalary += dayFactor * Number(worker.baseSalaryAmount || 0);

            if (a.extraShift && a.extraShiftPay) {
                extraShiftAmount += Number(a.extraShiftPay);
            }
        });

        const totalSalaryBeforeDeductions = grossSalary + extraShiftAmount;
        const totalBorrow = getTotalPendingBorrowAmount(workerId);
        const finalPayableSalary = Math.max(0, totalSalaryBeforeDeductions - totalBorrow);

        return {
            workerId,
            workerName: worker.name,
            fromDate,
            toDate,
            daysPresent,
            morningPresent,
            afternoonPresent,
            grossSalary,
            extraShiftAmount,
            totalSalaryBeforeDeductions,
            totalBorrow,
            finalPayableSalary,
            pendingBorrows: getWorkerPendingBorrows(workerId)
        };
    };

    const contextValue = {
        ...data,
        loading,
        addWorker,
        removeWorker,
        updateWorker,
        getWorkerById,
        getWorkerByUserId,
        markAttendance,
        getWorkerAttendance,
        addBorrow,
        markBorrowAsPaid,
        getWorkerBorrows,
        getWorkerPendingBorrows,
        getTotalPendingBorrowAmount,
        addPayment,
        getWorkerPayments,
        calculateSalaryForPeriod
    };

    return (
        <DataContext.Provider value={contextValue}>
            {children}
        </DataContext.Provider>
    );
}

export function useData() {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
}
