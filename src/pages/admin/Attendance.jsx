import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../lib/utils';
import { Calendar, CheckCircle, Clock } from 'lucide-react';
import { format, isSameDay, parseISO } from 'date-fns';

export default function Attendance() {
    const { workers, attendance, markAttendance } = useData();
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    // Get attendance data for selected date
    const selectedDateAttendance = attendance.filter(a => isSameDay(parseISO(a.date), parseISO(selectedDate)));

    const handleAttendanceChange = (workerId, field, value) => {
        // Check if there's an existing record for this worker today we are editing from state
        const existingRecord = selectedDateAttendance.find(a => a.workerId === workerId) || {
            workerId,
            date: new Date(selectedDate).toISOString(),
            morning: false,
            afternoon: false,
            extraShift: false,
            extraShiftPay: 0
        };

        const newRecord = { ...existingRecord, [field]: value };

        // If extra shift is unchecked, reset its pay
        if (field === 'extraShift' && !value) {
            newRecord.extraShiftPay = 0;
        }

        markAttendance(newRecord);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Mark Attendance</h1>
                    <p className="text-sm text-gray-500">Record daily attendance and extra shifts.</p>
                </div>

                <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
                    <Calendar className="w-5 h-5 text-indigo-600" />
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="border-none focus:ring-0 text-sm font-medium text-gray-700 bg-transparent p-0 cursor-pointer"
                    />
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                {workers.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                        No workers found. Please add workers first.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Worker Name</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Morning (0.5)</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Afternoon (0.5)</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Extra Shift</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Extra Pay (₹)</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {workers.map((worker) => {
                                    const record = selectedDateAttendance.find(a => a.workerId === worker.id) || {
                                        morning: false,
                                        afternoon: false,
                                        extraShift: false,
                                        extraShiftPay: ''
                                    };

                                    const isPresent = record.morning || record.afternoon;

                                    return (
                                        <tr key={worker.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                                                        {worker.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="ml-3">
                                                        <div className="text-sm font-medium text-gray-900">{worker.name}</div>
                                                        <div className="text-xs text-gray-500">{formatCurrency(worker.baseSalaryAmount)}/day</div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <input
                                                    type="checkbox"
                                                    checked={record.morning}
                                                    onChange={(e) => handleAttendanceChange(worker.id, 'morning', e.target.checked)}
                                                    className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
                                                />
                                            </td>

                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <input
                                                    type="checkbox"
                                                    checked={record.afternoon}
                                                    onChange={(e) => handleAttendanceChange(worker.id, 'afternoon', e.target.checked)}
                                                    className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
                                                />
                                            </td>

                                            <td className="px-6 py-4 whitespace-nowrap text-center bg-orange-50/30 border-l border-r border-gray-100">
                                                <input
                                                    type="checkbox"
                                                    checked={record.extraShift}
                                                    onChange={(e) => handleAttendanceChange(worker.id, 'extraShift', e.target.checked)}
                                                    className="h-5 w-5 text-orange-500 focus:ring-orange-500 border-gray-300 rounded cursor-pointer"
                                                />
                                            </td>

                                            <td className="px-6 py-4 whitespace-nowrap bg-orange-50/30 border-r border-gray-100">
                                                {record.extraShift ? (
                                                    <div className="relative rounded-md shadow-sm max-w-[120px]">
                                                        <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                                                            <span className="text-gray-500 sm:text-xs">₹</span>
                                                        </div>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            value={record.extraShiftPay || ''}
                                                            onChange={(e) => handleAttendanceChange(worker.id, 'extraShiftPay', e.target.value)}
                                                            className="focus:ring-orange-500 border focus:border-orange-500 block w-full pl-6 pr-2 sm:text-sm border-gray-300 rounded-md py-1.5"
                                                            placeholder="Amount"
                                                        />
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 text-sm italic">-</span>
                                                )}
                                            </td>

                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                {isPresent ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        <CheckCircle className="w-3 h-3" />
                                                        Present
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                        <Clock className="w-3 h-3" />
                                                        Absent
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
