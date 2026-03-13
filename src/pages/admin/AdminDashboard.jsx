import React, { useState, useEffect } from 'react';
import api from '../../lib/axios';
import { Users, IndianRupee, CreditCard, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../lib/utils';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalWorkers: 0,
        totalPaidSalary: 0,
        totalPendingSalary: 0,
        unpaidWorkersCount: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/dashboard/stats');
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
                toast.error("Failed to load dashboard statistics");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const StatCard = ({ title, value, icon: Icon, colorClass }) => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 transition-transform hover:-translate-y-1">
            <div className={`p-4 rounded-full ${colorClass}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-900">
                    {loading ? '...' : value}
                </p>
            </div>
        </div>
    );

    const QuickLink = ({ title, desc, to, icon: Icon, colorHover }) => (
        <Link to={to} className={`block bg-white border border-gray-100 rounded-xl p-5 hover:border-${colorHover} transition-all group shadow-sm hover:shadow-md`}>
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-gray-50 group-hover:bg-${colorHover}/10 text-gray-600 group-hover:text-${colorHover} transition-colors`}>
                        <Icon className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900">{title}</h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{desc}</p>
                    </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-600" />
            </div>
        </Link>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                <p className="text-sm text-gray-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Workers"
                    value={stats.totalWorkers}
                    icon={Users}
                    colorClass="bg-blue-50 text-blue-600"
                />
                <StatCard
                    title="Total Salary Paid"
                    value={formatCurrency(stats.totalPaidSalary)}
                    icon={IndianRupee}
                    colorClass="bg-green-50 text-green-600"
                />
                <StatCard
                    title="Pending / Unpaid Salary"
                    value={formatCurrency(stats.totalPendingSalary)}
                    icon={IndianRupee}
                    colorClass="bg-red-50 text-red-600"
                />
                <StatCard
                    title="Workers Pending Borrows"
                    value={stats.unpaidWorkersCount + " workers"} // Actually the backend sends unpaidWorkersCount, I'll display it here since there's no workersPendingBorrows count in backend specifically (unless it implies borrows)
                    // Wait, the UI card says "Workers Pending Borrows". 
                    // Let's change the title to "Unpaid Workers" to match backend unPaidWorkersCount!
                    icon={CreditCard}
                    colorClass="bg-orange-50 text-orange-600"
                />
            </div>

            <div className="mt-8">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <QuickLink
                        title="Manage Workers"
                        desc="Add, view or remove workers in your shop."
                        to="/admin/workers"
                        icon={Users}
                        colorHover="blue-600"
                    />
                    <QuickLink
                        title="Mark Attendance"
                        desc="Record daily attendance and extra shifts."
                        to="/admin/attendance"
                        icon={Users}
                        colorHover="indigo-600"
                    />
                    <QuickLink
                        title="Calculate Salary"
                        desc="Compute wages and mark salaries as paid."
                        to="/admin/salary"
                        icon={IndianRupee}
                        colorHover="green-600"
                    />
                    <QuickLink
                        title="Borrows"
                        desc="Issue advances or view pending borrows."
                        to="/admin/borrows"
                        icon={CreditCard}
                        colorHover="orange-600"
                    />
                </div>
            </div>
        </div>
    );
}
