import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { CalendarCheck, Check, X, Ban, User, Phone, MapPin } from 'lucide-react';

export const Bookings: React.FC = () => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings');
      setBookings(response.data);
    } catch (err) {
      console.error('Failed to fetch bookings list', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await api.put(`/bookings/${id}/status`, { status: newStatus });
      setBookings(bookings.map(b => b.id === id ? { ...b, status: newStatus } : b));
      alert(`Booking status changed to ${newStatus}`);
    } catch (err) {
      console.error('Status change error', err);
      alert('Failed to update booking status');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="space-y-8 font-sans pb-12">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold font-outfit text-gray-900 tracking-tight font-sans">Trial Measurement Bookings</h1>
        <p className="text-sm text-gray-500 mt-1 font-medium">Verify appointments, allocate fitting counters, and approve scheduled timeslots</p>
      </div>

      {/* Bookings List container */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cmsBlue mx-auto"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead className="bg-gray-50 font-outfit">
                <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Appt Date</th>
                  <th className="px-6 py-4">Time Slot</th>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">Parent Details</th>
                  <th className="px-6 py-4">Campus Counter</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50/70 transition-all duration-150">
                    <td className="px-6 py-4 text-cmsBlue font-bold">
                      {new Date(b.appointmentDate).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-gray-600">{b.appointmentTime}</td>
                    <td className="px-6 py-4 font-bold text-gray-900">{b.studentName}</td>
                    <td className="px-6 py-4 text-xs">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold flex items-center gap-1"><User className="h-3.5 w-3.5 text-gray-400" /> {b.parent?.name}</span>
                        <span className="text-gray-400 flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-gray-400" /> {b.parent?.phone || 'No phone'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1 text-xs text-gray-500">
                        <MapPin className="h-3.5 w-3.5 text-gray-400" /> {b.campus.replace(' Campus', '')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs rounded-full font-bold ${getStatusBadge(b.status)}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {b.status === 'PENDING' && (
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'CONFIRMED')}
                            title="Confirm Booking"
                            className="p-1.5 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg transition-all duration-150 border border-green-200"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                        {b.status === 'CONFIRMED' && (
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'COMPLETED')}
                            title="Mark as Visited"
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-all duration-150 border border-blue-200"
                          >
                            <CalendarCheck className="h-4 w-4" />
                          </button>
                        )}
                        {b.status !== 'CANCELLED' && b.status !== 'COMPLETED' && (
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'CANCELLED')}
                            title="Cancel Appointment"
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg transition-all duration-150 border border-red-200"
                          >
                            <Ban className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">No trial bookings listed.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
export default Bookings;
