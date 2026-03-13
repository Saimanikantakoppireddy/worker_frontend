import React from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../lib/utils';
import { IndianRupee, CreditCard, CheckCircle } from 'lucide-react';

export default function MySalary() {
    const { user } = useAuth();
    const { getWorkerByUserId, getWorkerPayments, getWorkerBorrows } = useData();

    const worker = getWorkerByUserId(user.id);

    if (!worker) {
        return <div className="p-8 text-center text-gray-500">Your account is not linked to a worker profile yet.</div>;
    }

    const payments = getWorkerPayments(worker.id).sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));
    const borrows = getWorkerBorrows(worker.id).sort((a, b) => new Date(b.date) - new Date(a.date));

    const totalPaid = payments.reduce((sum, p) => sum + Number(p.totalAmount || p.paidAmount || p.finalPayableSalary || 0), 0);
    const totalPendingBorrow = borrows.filter(b => b.status === 'pending').reduce((sum, b) => sum + Number(b.amount || 0), 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Salary & Borrows</h1>
                    <p className="text-sm text-gray-500">View your payment history and outstanding advances.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Salary History */}
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            <IndianRupee className="w-5 h-5 text-green-600" />
                            Payment History
                        </h3>
                        <span className="text-sm font-medium text-gray-500">Total: {formatCurrency(totalPaid)}</span>
                    </div>

                    <div className="flex-1 overflow-y-auto max-h-[500px] p-0">
                        {payments.length === 0 ? (
                            <div className="p-10 text-center text-sm text-gray-500">No payment records found.</div>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {payments.map(p => (
                                    <li key={p.id} className="p-4 hover:bg-gray-50 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="text-sm font-semibold text-gray-900">
                                                    {new Date(p.fromDate).toLocaleDateString()} - {new Date(p.toDate).toLocaleDateString()}
                                                </p>
                                                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                                    <CheckCircle className="w-3 h-3 text-green-500" />
                                                    Paid on {new Date(p.paymentDate).toLocaleDateString()} at {p.paymentTime || new Date(p.paymentDate).toLocaleTimeString()}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-lg font-bold text-green-600">+{formatCurrency(p.totalAmount || p.paidAmount || p.finalPayableSalary)}</p>
                                            </div>
                                        </div>

                                        <div className="mt-3 text-xs bg-gray-50 rounded p-2 border border-gray-100">
                                            <div className="flex justify-between text-gray-600">
                                                <span>Base Salary:</span>
                                                <span>{formatCurrency(p.grossSalary)}</span>
                                            </div>
                                            {p.extraShiftAmount > 0 && (
                                                <div className="flex justify-between text-gray-600">
                                                    <span>Extra Shifts:</span>
                                                    <span>+{formatCurrency(p.extraShiftAmount)}</span>
                                                </div>
                                            )}
                                            {p.deductedBorrow > 0 && (
                                                <div className="flex justify-between text-orange-600 font-medium">
                                                    <span>Borrow Deduction:</span>
                                                    <span>-{formatCurrency(p.deductedBorrow)}</span>
                                                </div>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Borrows History */}
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-orange-600" />
                            Borrows / Advances
                        </h3>
                        <span className={`text-sm font-bold px-2 py-1 rounded bg-orange-100 ${totalPendingBorrow > 0 ? 'text-red-700' : 'text-green-700'}`}>
                            Pending: {formatCurrency(totalPendingBorrow)}
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto max-h-[500px] p-0">
                        {borrows.length === 0 ? (
                            <div className="p-10 text-center text-sm text-gray-500">No borrow records found.</div>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {borrows.map(b => (
                                    <li key={b.id} className="p-4 hover:bg-gray-50 transition-colors">
                                        <div className="flex justify-between items-center">
                                            <div className="flex gap-3 items-center">
                                                <div className={`p-2 rounded-full ${b.status === 'pending' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                                                    <CreditCard className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className={`text-sm font-semibold ${b.status === 'pending' ? 'text-red-600' : 'text-gray-400 line-through'}`}>
                                                        {formatCurrency(b.amount)}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {new Date(b.date).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right flex flex-col items-end gap-1">
                                                {b.status === 'pending' ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800 border border-orange-200">Pending Deduction</span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 border border-green-200">Fully Settled</span>
                                                )}
                                                <span className="text-[10px] text-gray-500 capitalize">{b.description}</span>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
