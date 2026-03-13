import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../lib/utils';
import { Calendar, Filter, FileText, IndianRupee, CreditCard } from 'lucide-react';
import { isWithinInterval, parseISO } from 'date-fns';

export default function History() {
    const { workers, attendance, payments, borrows } = useData();
    const [activeTab, setActiveTab] = useState('attendance'); // 'attendance', 'payments', 'borrows'

    const [filterWorkerId, setFilterWorkerId] = useState('all');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const filterByDate = (dateString) => {
        if (!fromDate && !toDate) return true;
        const date = new Date(dateString);
        const start = fromDate ? new Date(fromDate) : new Date('2000-01-01');
        const end = toDate ? new Date(toDate) : new Date('2100-01-01');
        end.setHours(23, 59, 59, 999);

        return isWithinInterval(date, { start, end });
    };

    const getWorkerName = (id) => {
        const worker = workers.find(w => w.id === id);
        return worker ? worker.name : 'Unknown Worker';
    };

    // Filtered Data
    const filteredAttendance = attendance.filter(a => {
        const matchWorker = filterWorkerId === 'all' || a.workerId === filterWorkerId;
        return matchWorker && filterByDate(a.date);
    }).sort((a, b) => new Date(b.date) - new Date(a.date));

    const filteredPayments = payments.filter(p => {
        const matchWorker = filterWorkerId === 'all' || p.workerId === filterWorkerId;
        return matchWorker && filterByDate(p.paymentDate);
    }).sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));

    const filteredBorrows = borrows.filter(b => {
        const matchWorker = filterWorkerId === 'all' || b.workerId === filterWorkerId;
        return matchWorker && filterByDate(b.date);
    }).sort((a, b) => new Date(b.date) - new Date(a.date));

    const TabButton = ({ id, label, icon: Icon }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 py-3 px-5 text-sm font-medium border-b-2 transition-colors ${activeTab === id
                ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
        >
            <Icon className="w-4 h-4" />
            {label}
        </button>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">System History</h1>
                    <p className="text-sm text-gray-500">View logs of all attendance, payments, and borrow activities.</p>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-end gap-4">
                <div className="flex-1 w-full flex items-center gap-2 text-indigo-600 font-medium">
                    <Filter className="w-5 h-5" />
                    <span>Filters</span>
                </div>

                <div className="w-full md:w-auto">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Worker</label>
                    <select
                        value={filterWorkerId}
                        onChange={(e) => setFilterWorkerId(e.target.value)}
                        className="block w-full pl-3 pr-10 py-2 sm:text-sm border-gray-300 rounded-md border focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="all">All Workers</option>
                        {workers.map(w => (
                            <option key={w.id} value={w.id}>{w.name}</option>
                        ))}
                    </select>
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">From Date</label>
                        <div className="relative rounded-md shadow-sm">
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pr-3 sm:text-sm border-gray-300 rounded-md py-2 border"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">To Date</label>
                        <div className="relative rounded-md shadow-sm">
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                min={fromDate}
                                className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pr-3 sm:text-sm border-gray-300 rounded-md py-2 border"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="flex border-b border-gray-200">
                    <TabButton id="attendance" label="Attendance History" icon={FileText} />
                    <TabButton id="payments" label="Payment History" icon={IndianRupee} />
                    <TabButton id="borrows" label="Borrow History" icon={CreditCard} />
                </div>

                <div className="p-0">
                    {/* ATTENDANCE TAB */}
                    {activeTab === 'attendance' && (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Worker</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Record</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Extra Shift</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredAttendance.length === 0 ? (
                                        <tr><td colSpan="4" className="px-6 py-10 text-center text-sm text-gray-500">No attendance records found.</td></tr>
                                    ) : (
                                        filteredAttendance.map(a => (
                                            <tr key={a.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                                    {new Date(a.date).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {getWorkerName(a.workerId)} <span className="text-xs text-gray-500">({a.workerId})</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    {a.morning && <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 mr-2">Morning</span>}
                                                    {a.afternoon && <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">Afternoon</span>}
                                                    {!a.morning && !a.afternoon && <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">Absent</span>}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    {a.extraShift ? (
                                                        <span className="text-orange-600 font-medium">Yes (+{formatCurrency(a.extraShiftPay)})</span>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* PAYMENTS TAB */}
                    {activeTab === 'payments' && (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Date & Time</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Worker</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salary Period</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Breakdown</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Paid Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredPayments.length === 0 ? (
                                        <tr><td colSpan="5" className="px-6 py-10 text-center text-sm text-gray-500">No payment records found.</td></tr>
                                    ) : (
                                        filteredPayments.map(p => (
                                            <tr key={p.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900 font-medium">{new Date(p.paymentDate).toLocaleDateString()}</div>
                                                    <div className="text-xs text-gray-500">{p.paymentTime || new Date(p.paymentDate).toLocaleTimeString()}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {getWorkerName(p.workerId)} <span className="text-xs text-gray-500">({p.workerId})</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-xs">
                                                    {new Date(p.fromDate).toLocaleDateString()} to {new Date(p.toDate).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">
                                                    <div className="flex flex-col gap-1">
                                                        <span>Base: {formatCurrency(p.grossSalary)}</span>
                                                        {p.extraShiftAmount > 0 && <span className="text-green-600">Extra: +{formatCurrency(p.extraShiftAmount)}</span>}
                                                        {p.deductedBorrow > 0 && <span className="text-red-600">Deducted: -{formatCurrency(p.deductedBorrow)}</span>}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-indigo-700">
                                                    {formatCurrency(p.totalAmount || p.paidAmount || p.finalPayableSalary)}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* BORROWS TAB */}
                    {activeTab === 'borrows' && (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue Date</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Worker</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredBorrows.length === 0 ? (
                                        <tr><td colSpan="5" className="px-6 py-10 text-center text-sm text-gray-500">No borrow records found.</td></tr>
                                    ) : (
                                        filteredBorrows.map(b => (
                                            <tr key={b.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                                    {new Date(b.date).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {getWorkerName(b.workerId)} <span className="text-xs text-gray-500">({b.workerId})</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {b.description || '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    {b.status === 'pending' ? (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800">Pending</span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">Paid (Settled)</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-gray-900">
                                                    {formatCurrency(b.amount)}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
