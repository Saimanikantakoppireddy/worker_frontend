import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../lib/utils';
import { Calendar, Search, CheckCircle, IndianRupee } from 'lucide-react';
import { startOfMonth, endOfMonth, format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Salary() {
    const { workers, calculateSalaryForPeriod, addPayment } = useData();

    // Default to current month
    const today = new Date();
    const [fromDate, setFromDate] = useState(format(startOfMonth(today), 'yyyy-MM-dd'));
    const [toDate, setToDate] = useState(format(endOfMonth(today), 'yyyy-MM-dd'));
    const [searchTerm, setSearchTerm] = useState('');

    const filteredWorkers = workers.filter(w =>
        w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleMarkAsPaid = (workerId) => {
        const salaryData = calculateSalaryForPeriod(workerId, fromDate, toDate);

        if (salaryData.finalPayableSalary <= 0 && salaryData.totalBorrow <= 0) {
            toast.error('Nothing to pay for this period.');
            return;
        }

        if (window.confirm(`Mark ${formatCurrency(salaryData.finalPayableSalary)} as paid for ${salaryData.workerName}?`)) {
            addPayment({
                workerId: salaryData.workerId,
                fromDate: salaryData.fromDate,
                toDate: salaryData.toDate,
                totalAmount: salaryData.finalPayableSalary,
                grossSalary: salaryData.grossSalary,
                extraShiftAmount: salaryData.extraShiftAmount,
                deductedBorrow: salaryData.totalBorrow,
            }, salaryData.pendingBorrows.map(b => b.id)); // Pass borrow IDs to mark them as paid
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Salary Calculation</h1>
                    <p className="text-sm text-gray-500">Calculate wages and mark them as paid.</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-end gap-4">
                <div className="flex-1 w-full">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Search Worker</label>
                    <div className="relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                            placeholder="Name or ID"
                        />
                    </div>
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">From Date</label>
                        <div className="relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Calendar className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-3 sm:text-sm border-gray-300 rounded-md py-2 border"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">To Date</label>
                        <div className="relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Calendar className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                min={fromDate}
                                className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-3 sm:text-sm border-gray-300 rounded-md py-2 border"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Salary List */}
            <div className="grid grid-cols-1 gap-6">
                {filteredWorkers.length === 0 ? (
                    <div className="bg-white p-10 rounded-xl border border-gray-200 text-center text-gray-500 shadow-sm">
                        No workers match your search.
                    </div>
                ) : (
                    filteredWorkers.map(worker => {
                        const data = calculateSalaryForPeriod(worker.id, fromDate, toDate);
                        if (!data) return null;

                        return (
                            <div key={worker.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg">
                                            {worker.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">{worker.name}</h3>
                                            <p className="text-sm text-gray-500">ID: <span className="font-mono">{worker.id}</span> • Base: {formatCurrency(worker.baseSalaryAmount)}/day</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleMarkAsPaid(worker.id)}
                                        disabled={data.finalPayableSalary <= 0}
                                        className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-colors ${data.finalPayableSalary > 0
                                                ? 'bg-green-600 text-white hover:bg-green-700 shadow-sm'
                                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            }`}
                                    >
                                        <CheckCircle className="w-5 h-5" />
                                        Mark as Paid
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-100">
                                    <div className="p-5">
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Attendance Stats</p>
                                        <ul className="space-y-2 text-sm text-gray-700">
                                            <li className="flex justify-between">
                                                <span>Total Days Present:</span>
                                                <span className="font-semibold">{data.daysPresent} days</span>
                                            </li>
                                            <li className="flex justify-between text-gray-500 text-xs">
                                                <span>(Morning Only / Afternoon Only)</span>
                                                <span>{data.morningPresent} / {data.afternoonPresent}</span>
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="p-5">
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Earnings</p>
                                        <ul className="space-y-2 text-sm text-gray-700">
                                            <li className="flex justify-between">
                                                <span>Gross Salary:</span>
                                                <span className="font-semibold">{formatCurrency(data.grossSalary)}</span>
                                            </li>
                                            <li className="flex justify-between text-green-600">
                                                <span>Extra Shifts Pay:</span>
                                                <span className="font-semibold">+{formatCurrency(data.extraShiftAmount)}</span>
                                            </li>
                                            <li className="flex justify-between border-t border-gray-100 pt-2 mt-2 font-medium">
                                                <span>Total Earnings:</span>
                                                <span>{formatCurrency(data.totalSalaryBeforeDeductions)}</span>
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="p-5 bg-orange-50/30">
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Deductions (Borrows)</p>
                                        <ul className="space-y-2 text-sm text-gray-700">
                                            {data.pendingBorrows.length === 0 ? (
                                                <li className="text-gray-500 italic">No pending borrows.</li>
                                            ) : (
                                                data.pendingBorrows.map(b => (
                                                    <li key={b.id} className="flex justify-between text-orange-600">
                                                        <span className="truncate max-w-[120px]" title={b.description}>{new Date(b.date).toLocaleDateString()} - {b.description || 'Advance'}</span>
                                                        <span className="font-semibold">-{formatCurrency(b.amount)}</span>
                                                    </li>
                                                ))
                                            )}

                                            <li className="flex justify-between border-t border-orange-100 pt-2 mt-2 font-medium text-orange-700">
                                                <span>Total Deductions:</span>
                                                <span>-{formatCurrency(data.totalBorrow)}</span>
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="p-5 bg-indigo-50/50 flex flex-col justify-center">
                                        <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Final Payable Salary</p>
                                        <p className="text-3xl font-extrabold text-indigo-900 mb-2">
                                            {formatCurrency(data.finalPayableSalary)}
                                        </p>
                                        <p className="text-xs text-indigo-500">
                                            For period: {new Date(fromDate).toLocaleDateString()} - {new Date(toDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
