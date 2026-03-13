import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, LogOut, Users, FileText, IndianRupee, History, LayoutDashboard } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function AppLayout({ role, children }) {
    const { user, logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    const adminLinks = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
        { name: 'Manage Workers', icon: Users, path: '/admin/workers' },
        { name: 'Attendance', icon: FileText, path: '/admin/attendance' },
        { name: 'Salary & Payment', icon: IndianRupee, path: '/admin/salary' },
        { name: 'Borrows', icon: IndianRupee, path: '/admin/borrows' },
        { name: 'History', icon: History, path: '/admin/history' },
    ];

    const workerLinks = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/worker' },
        { name: 'My Attendance', icon: FileText, path: '/worker/attendance' },
        { name: 'Salary & Borrows', icon: IndianRupee, path: '/worker/salary' },
    ];

    const links = role === 'Admin' ? adminLinks : workerLinks;

    const NavContent = () => (
        <div className="flex flex-col h-full bg-indigo-900 text-white">
            <div className="h-16 flex items-center px-6 font-bold text-xl border-b border-indigo-800">
                WorkTime {role}
            </div>
            <div className="flex-1 overflow-y-auto py-4">
                <nav className="px-3 space-y-1">
                    {links.map((item) => {
                        const isActive = location.pathname === item.path || (location.pathname.startsWith(item.path) && item.path !== `/${role.toLowerCase()}`);
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
                                        ? 'bg-indigo-800 text-white'
                                        : 'text-indigo-100 hover:bg-indigo-800 hover:text-white'
                                    }`}
                            >
                                <item.icon className={`mr-3 h-5 w-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-indigo-300'}`} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>
            <div className="p-4 border-t border-indigo-800">
                <div className="flex items-center gap-3 px-3 py-2">
                    <div className="bg-indigo-800 p-2 rounded-full">
                        <Users className="w-5 h-5 text-indigo-200" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                        <p className="text-xs text-indigo-300 truncate">{user?.email}</p>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-800 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-gray-900/80 backdrop-blur-sm lg:hidden transition-opacity"
                    onClick={toggleSidebar}
                />
            )}

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-50 w-72 transform bg-indigo-900 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}>
                <NavContent />
            </div>

            {/* Main content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">
                    <button
                        onClick={toggleSidebar}
                        className="lg:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100"
                    >
                        {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>

                    <div className="flex-1 flex justify-end">
                        {/* Topbar right side stuff if needed */}
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
