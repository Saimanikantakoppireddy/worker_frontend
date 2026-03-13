import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../lib/utils';
import { FileText, IndianRupee, CreditCard } from 'lucide-react';

export default function WorkerDashboard() {
    const { user } = useAuth();
    const { workers, updateWorker, getWorkerByUserId, getWorkerAttendance, getWorkerPayments, getTotalPendingBorrowAmount } = useData();

    const [linkError, setLinkError] = useState('');
    const [inputId, setInputId] = useState('');
    const [inputName, setInputName] = useState('');

    const worker = getWorkerByUserId(user.id);

    const handleLinkAccount = (e) => {
        e.preventDefault();
        setLinkError('');

        const matchedWorker = workers.find(w => w.id === inputId && w.name === inputName);

        if (matchedWorker) {
            updateWorker(matchedWorker.id, { userId: user.id });
            toast.success('Account linked successfully!');
        } else {
            setLinkError('Invalid Worker ID or Name. Please ensure they match exactly.');
        }
    };

    if (!worker) {
        return (
            <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Link Your Profile</h2>
                <p className="text-sm text-gray-500 mb-6">
                    Your account has not been linked to a worker profile yet. Enter the credentials provided by your Administrator.
                </p>

                {linkError && (
                    <div className="mb-4 bg-red-50 border-l-4 border-red-400 p-4">
                        <p className="text-sm text-red-700">{linkError}</p>
                    </div>
                )}

                <form onSubmit={handleLinkAccount} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Worker ID</label>
                        <input
                            type="text"
                            required
                            value={inputId}
                            onChange={(e) => setInputId(e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border py-2 px-3"
                            placeholder="e.g. ltw8501"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Worker Name</label>
                        <input
                            type="text"
                            required
                            value={inputName}
                            onChange={(e) => setInputName(e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border py-2 px-3"
                            placeholder="Exact name as added by Admin"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Link Account
                    </button>
                </form>
            </div>
        );
    }

    // Calculate worker specific stats
    const attendance = getWorkerAttendance(worker.id);
    const payments = getWorkerPayments(worker.id);
    const totalPendingBorrow = getTotalPendingBorrowAmount(worker.id);

    const totalEarned = payments.reduce((sum, p) => sum + Number(p.totalAmount || p.finalPayableSalary || 0), 0);

    const StatCard = ({ title, value, icon: Icon, colorClass }) => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
            <div className={`p-4 rounded-full ${colorClass}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Welcome, {worker.name}</h1>
                    <p className="text-sm text-gray-500">Here is your current status overview.</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Attendance Days"
                    value={attendance.length}
                    icon={FileText}
                    colorClass="bg-blue-50 text-blue-600"
                />
                <StatCard
                    title="Total Earnings Received"
                    value={formatCurrency(totalEarned)}
                    icon={IndianRupee}
                    colorClass="bg-green-50 text-green-600"
                />
                <StatCard
                    title="Pending Borrows"
                    value={formatCurrency(totalPendingBorrow)}
                    icon={CreditCard}
                    colorClass="bg-orange-50 text-orange-600"
                />
            </div>

            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm mt-8">
                <div className="px-6 py-5 border-b border-gray-100">
                    <h3 className="text-lg font-medium text-gray-900">Your Base Profile</h3>
                </div>
                <div className="px-6 py-5">
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Full name</dt>
                            <dd className="mt-1 text-sm text-gray-900">{worker.name}</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Base Salary</dt>
                            <dd className="mt-1 text-sm text-gray-900">{formatCurrency(worker.baseSalaryAmount)} / day</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Worker ID</dt>
                            <dd className="mt-1 text-sm text-gray-900 font-mono text-xs">{worker.id}</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Joined Date</dt>
                            <dd className="mt-1 text-sm text-gray-900">{new Date(worker.createdAt).toLocaleDateString()}</dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    );
}
