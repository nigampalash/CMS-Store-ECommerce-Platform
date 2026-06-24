'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { setCredentials, logout } from '../../store/slices/authSlice';
import axios from 'axios';
import { User, Mail, Lock, Phone, UserPlus, LogOut, CheckCircle, GraduationCap, MapPin, Plus, ShieldAlert } from 'lucide-react';

export default function Profile() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();

  const redirectUrl = searchParams.get('redirect');

  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [mounted, setMounted] = useState(false);

  // Authentication tabs: login / register
  const [isLogin, setIsLogin] = useState(true);
  const [roleSelection, setRoleSelection] = useState('STUDENT'); // STUDENT, PARENT

  // Form inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [campus, setCampus] = useState('Gomti Nagar Campus');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  // Parent student link form inputs
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [studentClass, setStudentClass] = useState('Class 1-5');
  const [studentCampus, setStudentCampus] = useState('Gomti Nagar Campus');
  const [linkingLoading, setLinkingLoading] = useState(false);
  
  // Dashboard states
  const [profileDetails, setProfileDetails] = useState<any>(null);

  const fetchProfileDetails = async () => {
    try {
      const response = await axios.get('/api/auth/profile');
      setProfileDetails(response.data.user);
    } catch (err) {
      console.error('Failed to fetch profile details', err);
    }
  };

  useEffect(() => {
    setMounted(true);
    if (mounted && isAuthenticated && user) {
      fetchProfileDetails();
    }
  }, [isAuthenticated, user, mounted]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { accessToken, user: userProfile } = response.data;

      dispatch(setCredentials({ accessToken, user: userProfile }));

      // Redirect if route target exists
      if (redirectUrl) {
        router.push(redirectUrl);
      } else {
        fetchProfileDetails();
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setRegSuccess(false);

    const payload = {
      name,
      email,
      phone,
      password,
      role: roleSelection,
      campus: roleSelection === 'STUDENT' ? campus : null
    };

    try {
      await axios.post('/api/auth/register', payload);
      setRegSuccess(true);
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setIsLogin(true); // Toggle to login tab
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleLinkStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkingLoading(true);

    try {
      await axios.post('/api/auth/students', {
        name: studentName,
        rollNo,
        class: studentClass,
        campus: studentCampus
      });
      
      setStudentName('');
      setRollNo('');
      setShowLinkModal(false);
      fetchProfileDetails();
      alert('Student profile linked successfully!');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to link student profile');
    } finally {
      setLinkingLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setProfileDetails(null);
    router.push('/');
  };

  if (!mounted) {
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

  const classes = ['Nursery', 'KG', 'Class 1-5', 'Class 6-12'];

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 font-sans pb-20">
      
      {/* 1. NOT Authenticated: Login and Registration tabs */}
      {!isAuthenticated || !user ? (
        <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-gray-200 shadow-lg space-y-6">
          <div className="text-center space-y-1">
            <div className="mx-auto h-12 w-12 bg-cmsBlue text-cmsGold rounded-xl flex items-center justify-center border border-cmsBlue-light shadow mb-2">
              <GraduationCap className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold font-outfit text-cmsBlue">
              {isLogin ? 'Sign In to Store' : 'Create Student/Parent Account'}
            </h2>
            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">CMS Store Lucknow</p>
          </div>

          {regSuccess && (
            <div className="bg-green-50 border border-green-200 p-4 rounded-xl flex items-start gap-2.5 text-xs text-green-800 font-semibold">
              <CheckCircle className="h-4.5 w-4.5 text-green-600 flex-shrink-0" />
              <span>Registration completed! Please sign in with your email.</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-2.5 text-xs text-red-700 font-semibold">
              <ShieldAlert className="h-4.5 w-4.5 text-red-500 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-4 text-xs font-semibold text-gray-500">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-gray-400 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="h-4.5 w-4.5 text-gray-450 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Rahul Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="h-4.5 w-4.5 text-gray-455 absolute left-3 top-3" />
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs"
                    />
                  </div>
                </div>

                {/* User Role Selection tabs */}
                <div className="grid grid-cols-2 gap-3 pb-2">
                  <button
                    type="button"
                    onClick={() => setRoleSelection('STUDENT')}
                    className={`py-2 rounded-lg border-2 text-center text-xs font-bold transition ${roleSelection === 'STUDENT' ? 'border-cmsBlue bg-cmsBlue/5 text-cmsBlue' : 'border-gray-250 text-gray-400'}`}
                  >
                    Register Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoleSelection('PARENT')}
                    className={`py-2 rounded-lg border-2 text-center text-xs font-bold transition ${roleSelection === 'PARENT' ? 'border-cmsBlue bg-cmsBlue/5 text-cmsBlue' : 'border-gray-250 text-gray-400'}`}
                  >
                    Register Parent
                  </button>
                </div>

                {/* Student specific campus dropdown */}
                {roleSelection === 'STUDENT' && (
                  <div>
                    <label className="block text-gray-400 mb-1">CMS Campus</label>
                    <select
                      value={campus}
                      onChange={(e) => setCampus(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs bg-white text-gray-700 font-semibold"
                    >
                      {campuses.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-gray-400 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="h-4.5 w-4.5 text-gray-460 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="name@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-400 mb-1">Password</label>
              <div className="relative">
                <Lock className="h-4.5 w-4.5 text-gray-470 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-cmsBlue hover:bg-cmsBlue-hover text-white text-xs font-bold rounded-xl shadow transition duration-200 mt-6"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Toggle trigger */}
          <div className="text-center pt-2">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-xs text-cmsBlue font-bold hover:underline"
            >
              {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
            </button>
          </div>
        </div>
      ) : (
        
        // 2. IS Authenticated: User Profile Dashboard
        <div className="space-y-8 text-left">
          
          {/* User Meta info */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 bg-cmsBlue text-cmsGold border border-cmsBlue-light font-bold font-outfit rounded-2xl flex items-center justify-center text-2xl shadow">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-bold font-outfit text-gray-900">{user.name}</h2>
                <p className="text-xs text-gray-400 font-semibold uppercase">{user.role} • {user.email}</p>
                {user.campus && (
                  <p className="text-[10px] text-cmsBlue font-bold flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {user.campus}</p>
                )}
              </div>
            </div>

            <div className="flex gap-3 w-full md:w-auto">
              {/* If user is Super Admin or Campus Admin, show link to Control Panel */}
              {(user.role === 'SUPER_ADMIN' || user.role === 'CAMPUS_ADMIN') && (
                <a
                  href="/admin/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 md:flex-initial text-center px-5 py-3 bg-cmsGold hover:bg-cmsGold-hover text-cmsBlue text-xs font-bold rounded-xl shadow transition"
                >
                  Admin Control Panel
                </a>
              )}
              
              <button
                onClick={handleLogout}
                className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-5 py-3 border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold rounded-xl transition"
              >
                <LogOut className="h-4.5 w-4.5" /> Log Out
              </button>
            </div>
          </div>

          {/* Linked student profiles block (only for PARENT role) */}
          {user.role === 'PARENT' && (
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="font-outfit text-lg font-bold text-cmsBlue flex items-center gap-2">
                  <GraduationCap className="h-5.5 w-5.5" /> Children Sizing Profiles
                </h3>
                <button
                  onClick={() => setShowLinkModal(true)}
                  className="flex items-center gap-1 text-xs text-cmsBlue font-bold hover:underline"
                >
                  <Plus className="h-4 w-4" /> Link New Profile
                </button>
              </div>

              {/* Children cards grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profileDetails?.students?.map((child: any) => (
                  <div key={child.id} className="p-4 bg-gray-50 border border-gray-150 rounded-xl space-y-2 text-xs font-semibold text-gray-600">
                    <h4 className="font-bold text-gray-800 text-sm flex items-center gap-1"><User className="h-4 w-4 text-gray-400" /> {child.name}</h4>
                    <p>Roll Number: <span className="font-mono text-gray-800 font-bold">{child.rollNo || 'N/A'}</span></p>
                    <p>Class Sizing: <span className="text-cmsBlue">{child.class}</span></p>
                    <p className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-gray-400" /> {child.campus.replace(' Campus','')}</p>
                  </div>
                ))}

                {(!profileDetails?.students || profileDetails.students.length === 0) && (
                  <div className="col-span-2 py-10 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-xl bg-white space-y-1">
                    <p>No student profiles linked yet.</p>
                    <p className="text-[10px]">Add child details to easily select class sizes at Checkout.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Child student link popup form */}
          {showLinkModal && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
                <div className="bg-cmsBlue p-5 flex items-center justify-between text-white border-b border-cmsBlue-dark">
                  <h3 className="font-outfit text-base font-bold">Link Student Profile</h3>
                  <button onClick={() => setShowLinkModal(false)} className="text-gray-300 hover:text-white">
                    <Plus className="h-6 w-6 rotate-45" />
                  </button>
                </div>

                <form onSubmit={handleLinkStudent} className="p-6 space-y-4 text-xs font-semibold text-gray-600">
                  <div>
                    <label className="block text-gray-400 mb-1">Child Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aarav Sharma"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs bg-gray-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">Roll Number (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. CMS-2026-0045"
                      value={rollNo}
                      onChange={(e) => setRollNo(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs bg-gray-50/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-400 mb-1">Class Range</label>
                      <select
                        value={studentClass}
                        onChange={(e) => setStudentClass(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs bg-white text-gray-700 font-semibold"
                      >
                        {classes.map(cl => (
                          <option key={cl} value={cl}>{cl}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-gray-400 mb-1">CMS Campus</label>
                      <select
                        value={studentCampus}
                        onChange={(e) => setStudentCampus(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs bg-white text-gray-700 font-semibold"
                      >
                        {campuses.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-6 border-t border-gray-150">
                    <button
                      type="button"
                      onClick={() => setShowLinkModal(false)}
                      className="py-3 border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={linkingLoading}
                      className="py-3 bg-cmsBlue hover:bg-cmsBlue-hover text-white text-xs font-bold rounded-xl transition shadow-md"
                    >
                      {linkingLoading ? 'Linking...' : 'Link child'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
