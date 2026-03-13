import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../lib/utils';
import { CreditCard, Plus, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Borrows() {
    const { workers, getWorkerBorrows, addBorrow, markBorrowAsPaid, getTotalPendingBorrowAmount } = useData();

    const [selectedWorkerId, setSelectedWorkerId] = useState('');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');

    const handleAddBorrow = (e) => {
        e.preventDefault();
        if (!selectedWorkerId || !amount) {
            toast.error('Please select a worker and enter an amount.');
            return;
        }

        addBorrow({
            workerId: selectedWorkerId,
            amount: Number(amount),
            description: description || 'Advance'
        });

        // Reset forms
        setSelectedWorkerId('');
        setAmount('');
        setDescription('');
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Borrow Management</h1>
                    <p className="text-sm text-gray-500">Issue advances and manage pending borrows.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Add Borrow Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Plus className="w-5 h-5 text-indigo-600" />
                            Issue New Advance
                        </h2>
                        <form onSubmit={handleAddBorrow} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Worker *</label>
                                <select
                                    required
                                    value={selectedWorkerId}
                                    onChange={(e) => setSelectedWorkerId(e.target.value)}
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border"
                                >
                                    <option value="" disabled>-- Select Worker --</option>
                                    {workers.map(w => (
                                        <option key={w.id} value={w.id}>{w.name} ({w.id})</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹) *</label>
                                <div className="relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <IndianRupee className="h-4 w-4 text-gray-400" />
                                    </div>
                                    <input
                                        type="number"
                                        min="1"
                                        required
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                                        placeholder="1000"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <input
                                    type="text"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                                    placeholder="e.g. Medical emergency"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                            >
                                Issue Advance
                            </button>
                        </form>
                    </div>
                </div>

                {/* Existing Borrows Overview */}
                <div className="lg:col-span-2">
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3 className="text-lg font-bold text-gray-900">Current Pending Balances</h3>
                        </div>

                        {workers.length === 0 ? (
                            <div className="p-10 text-center text-gray-500">
                                No workers found.
                            </div>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {workers.map(worker => {
                                    const pendingTotal = getTotalPendingBorrowAmount(worker.id);
                                    const allBorrows = getWorkerBorrows(worker.id);
                                    const pendingBorrows = allBorrows.filter(b => b.status === 'pending');

                                    if (allBorrows.length === 0) return null;

                                    return (
                                        <li key={worker.id} className="p-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 flex-shrink-0 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 font-bold">
                                                        {worker.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">{worker.name}</p>
                                                        <p className="text-xs text-gray-500">{pendingBorrows.length} pending records</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm text-gray-500">Total Pending</p>
                                                    <p className={`text-lg font-bold ${pendingTotal > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                                        {formatCurrency(pendingTotal)}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Timeline of borrows */}
                                            <div className="mt-4 bg-gray-50 rounded-lg p-4 border border-gray-100 ml-13">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">History</h4>
                                                <div className="space-y-3">
                                                    {allBorrows.sort((a, b) => new Date(b.date) - new Date(a.date)).map(b => (
                                                        <div key={b.id} className="flex items-center justify-between text-sm bg-white p-2 rounded border border-gray-100">
                                                            <div className="flex items-center gap-2">
                                                                <CreditCard className={`w-4 h-4 ${b.status === 'pending' ? 'text-orange-500' : 'text-green-500'}`} />
                                                                <span className="text-gray-900">{new Date(b.date).toLocaleDateString()}</span>
                                                                <span className="text-gray-500">- {b.description}</span>
                                                            </div>
                                                            <div className="flex items-center gap-3">
                                                                <span className={`font-medium ${b.status === 'pending' ? 'text-red-600' : 'text-gray-400 line-through'}`}>
                                                                    {formatCurrency(b.amount)}
                                                                </span>
                                                                {b.status === 'pending' ? (
                                                                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-orange-100 text-orange-800 uppercase">Pending</span>
                                                                ) : (
                                                                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-green-100 text-green-800 uppercase">Paid</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
