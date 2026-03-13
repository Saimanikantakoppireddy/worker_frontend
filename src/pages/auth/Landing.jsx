import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Users, ShieldCheck, Clock, CreditCard } from 'lucide-react';

export default function Landing() {
    const { user } = useAuth();

    if (user) {
        return <Navigate to={user.role === 'Admin' ? '/admin' : '/worker'} replace />;
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
                    <Users className="w-6 h-6" />
                    <span>WorkTime</span>
                </div>
                <div className="flex items-center gap-4">
                    <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">Log In</Link>
                    <Link to="/signup" className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors">Sign Up</Link>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 max-w-3xl leading-tight">
                    Manage Worker Attendance and Salaries <span className="text-indigo-600">Effortlessly</span>
                </h1>
                <p className="text-xl text-gray-600 mb-10 max-w-2xl">
                    The complete system for shop owners and managers to track attendance, calculate salaries, manage extra shifts, and record given borrows.
                </p>

                <div className="flex gap-4 mb-16">
                    <Link to="/signup" className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-600/30">
                        Get Started free
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center text-center">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
                            <Clock className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Track Attendance</h3>
                        <p className="text-gray-500">Easily mark morning, afternoon, and extra shifts for each worker.</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center text-center">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
                            <CreditCard className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Calculate Salaries</h3>
                        <p className="text-gray-500">Auto-calculate total payable salary considering regular attendance and borrows.</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center text-center">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Worker Portals</h3>
                        <p className="text-gray-500">Workers get a read-only portal to check their own daily records and salary info securely.</p>
                    </div>
                </div>
            </main>
        </div>
    );
}
