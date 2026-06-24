'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import axios from 'axios';
import { Calendar, Clock, MapPin, User, FileText, CheckCircle, ShieldAlert } from 'lucide-react';

export default function Booking() {
  const router = useRouter();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [mounted, setMounted] = useState(false);

  // Form states
  const [studentName, setStudentName] = useState('');
  const [campus, setCampus] = useState('Gomti Nagar Campus');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('09:00 AM - 10:00 AM');
  const [notes, setNotes] = useState('');
  
  // List states
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const fetchMyBookings = async () => {
    try {
      const response = await axios.get('/api/bookings/my-bookings');
      setBookings(response.data);
    } catch (err) {
      console.error('Failed to fetch bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    if (mounted && (!isAuthenticated || !user)) {
      router.push('/profile?redirect=/booking');
      return;
    }
    if (mounted) {
      fetchMyBookings();
    }
  }, [isAuthenticated, user, mounted]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(false);

    try {
      await axios.post('/api/bookings', {
        studentName,
        campus,
        appointmentDate,
        appointmentTime,
        notes
      });
      setSuccess(true);
      setStudentName('');
      setNotes('');
      // Refresh list
      fetchMyBookings();
      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to submit appointment slot');
    } finally {
      setSubmitting(false);
    }
  };

  if (!mounted || !user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cmsBlue"></div>
      </div>
    );
  }

  const campuses = [
    'Gomti Nagar Campus',
    'Station Road Campus',
    'Kanpur Road Campus',
    'Aliganj Campus',
    'Ayodhya Road Campus'
  ];

  const timeSlots = [
    '09:00 AM - 10:00 AM',
    '10:00 AM - 11:00 AM',
    '11:00 AM - 12:00 PM',
    '01:00 PM - 02:00 PM',
    '02:00 PM - 03:00 PM'
  ];

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'CANCELLED': return 'bg-red-50 text-red-600';
      default: return 'bg-yellow-100 text-yellow-800'; // PENDING
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 font-sans pb-20 space-y-8">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold font-outfit text-cmsBlue">Uniform Trial Booking</h1>
        <p className="text-xs text-gray-500 mt-1">Schedule an in-person measurement trial appointment at our campus store</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Booking Form */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm h-fit space-y-4">
          <h3 className="font-outfit text-sm font-bold text-gray-800 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-cmsBlue" /> Schedule Sizing Slot
          </h3>

          {success && (
            <div className="bg-green-50 border border-green-200 p-4 rounded-xl flex items-start gap-2.5 text-xs text-green-800 font-semibold">
              <CheckCircle className="h-4.5 w-4.5 text-green-600 flex-shrink-0" />
              <span>Appointment request submitted! Sizing specialist counter is reserved.</span>
            </div>
          )}

          <form onSubmit={handleBook} className="space-y-4 text-xs font-semibold text-gray-600">
            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Student Full Name</label>
              <div className="relative">
                <User className="h-4 w-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Sharma"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs bg-gray-50/50"
                />
              </div>
            </div>

            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Campus Fitting Counter</label>
              <select
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="w-full border border-gray-300 rounded-xl py-3.5 px-4 focus:ring-cmsBlue outline-none text-xs bg-white text-gray-700 font-semibold"
              >
                {campuses.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block uppercase text-[10px] text-gray-400 mb-1">Preferred Date</label>
                <input
                  type="date"
                  required
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs bg-gray-50/50"
                />
              </div>

              <div>
                <label className="block uppercase text-[10px] text-gray-400 mb-1">Preferred Timeslot</label>
                <select
                  value={appointmentTime}
                  onChange={(e) => setAppointmentTime(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl py-3.5 px-4 focus:ring-cmsBlue outline-none text-xs bg-white text-gray-700 font-semibold"
                >
                  {timeSlots.map(ts => (
                    <option key={ts} value={ts}>{ts}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Special fittings request (Optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mention any custom sizing adjustments, blazers fittings details..."
                className="w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs bg-gray-50/50"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-cmsBlue hover:bg-cmsBlue-hover text-white text-xs font-bold rounded-xl shadow transition disabled:opacity-50"
            >
              {submitting ? 'Submitting Appointment...' : 'Book measurement slot'}
            </button>
          </form>
        </div>

        {/* Right Side: Appointment status history list */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm lg:col-span-2 space-y-4">
          <h3 className="font-outfit text-sm font-bold text-gray-800 flex items-center gap-2">
            <Clock className="h-5 w-5 text-cmsBlue" /> My Scheduled Appointments
          </h3>

          {loading ? (
            <div className="py-12 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cmsBlue mx-auto"></div>
            </div>
          ) : (
            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
              {bookings.map((booking) => (
                <div key={booking.id} className="p-4 bg-gray-50 border border-gray-150 rounded-xl flex flex-wrap justify-between items-center gap-4 text-xs font-semibold">
                  <div className="space-y-1.5 text-left">
                    <p className="font-bold text-gray-900 flex items-center gap-1"><User className="h-4 w-4 text-gray-400" /> Student: {booking.studentName}</p>
                    <p className="text-[10px] text-gray-500 flex items-center gap-1"><MapPin className="h-4 w-4 text-gray-400" /> Counter: {booking.campus.replace(' Campus','')}</p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="space-y-1 text-right text-gray-600">
                      <p className="flex items-center gap-1 font-bold"><Calendar className="h-4 w-4 text-cmsBlue" /> {new Date(booking.appointmentDate).toLocaleDateString('en-IN')}</p>
                      <p className="text-[10px] flex items-center gap-1 font-mono"><Clock className="h-4 w-4 text-gray-400" /> {booking.appointmentTime}</p>
                    </div>

                    <span className={`px-2.5 py-1 text-[9px] rounded-full font-bold uppercase tracking-wider ${getStatusClass(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
              
              {bookings.length === 0 && (
                <div className="py-12 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-xl bg-white space-y-1">
                  <p>No measurement appointments scheduled.</p>
                  <p className="text-[10px]">Select a slot on the left to schedule uniform fits.</p>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
