import React, { useState } from 'react';
import { X, Lock, User, Mail, Phone, HardHat, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { validatePhone, validateEmail } from '../utils/validation';

export const UserAuthModal = ({ isOpen, onClose }) => {
  const { loginUser, registerUser, loading, authError, setAuthError } = useAuth();
  const { lang } = useLang();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [fieldErrors, setFieldErrors] = useState({});

  // Login inputs
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register inputs
  const [regData, setRegData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'Contractor',
    preferredCity: 'Bhilai',
  });

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    const res = await loginUser(loginEmail, loginPassword);
    if (res.success) {
      onClose();
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setFieldErrors({});

    const emailCheck = validateEmail(regData.email);
    if (!emailCheck.isValid) {
      setFieldErrors((prev) => ({ ...prev, email: emailCheck.error }));
      return;
    }

    if (regData.phone) {
      const phoneCheck = validatePhone(regData.phone);
      if (!phoneCheck.isValid) {
        setFieldErrors((prev) => ({ ...prev, phone: phoneCheck.error }));
        return;
      }
    }

    const res = await registerUser(regData);
    if (res.success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-900 max-h-[92vh] overflow-y-auto space-y-4">
        
        {/* Header */}
        <header className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <HardHat className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg text-slate-900 leading-tight">
                {lang === 'hi' ? 'खरीदार एवं ठेकेदार लॉगिन' : 'Buyer & Contractor Portal'}
              </h2>
              <span className="text-xs text-slate-500">
                {lang === 'hi'
                  ? 'सामग्री ऑर्डर ट्रैक करें और सीधे कोटेशन प्राप्त करें'
                  : 'Track dispatches & request direct yard quotes'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Tab switch */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setAuthError(null);
            }}
            className={`py-2 rounded-lg transition-all ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
            }`}
          >
            {lang === 'hi' ? 'लॉगिन करें' : 'Contractor Login'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setAuthError(null);
            }}
            className={`py-2 rounded-lg transition-all ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
            }`}
          >
            {lang === 'hi' ? 'नया खाता बनाएं' : 'Create Free Account'}
          </button>
        </div>

        {/* Error Callout */}
        {authError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        {/* Login Form */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold text-xs mb-1">
                {lang === 'hi' ? 'ईमेल' : 'Email Address'} *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="contractor@site.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold text-xs mb-1">
                {lang === 'hi' ? 'पासवर्ड' : 'Password'} *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs disabled:opacity-50"
            >
              {loading ? '...' : lang === 'hi' ? 'लॉगिन करें' : 'Sign In as Buyer'}
            </button>
          </form>
        )}

        {/* Register Form */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold text-xs mb-1">
                {lang === 'hi' ? 'पूरा नाम' : 'Full Name'} *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajesh Sharma"
                  value={regData.fullName}
                  onChange={(e) => setRegData({ ...regData, fullName: e.target.value })}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'ईमेल' : 'Email'} *
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={regData.email}
                  onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
                {fieldErrors.email && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'मोबाइल' : 'Mobile'}
                </label>
                <input
                  type="tel"
                  placeholder="+91 98261 12345"
                  value={regData.phone}
                  onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
                {fieldErrors.phone && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'पासवर्ड' : 'Password'} *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Min 6 chars"
                  value={regData.password}
                  onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'प्रोफ़ाइल प्रकार' : 'Role'}
                </label>
                <select
                  value={regData.role}
                  onChange={(e) => setRegData({ ...regData, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                >
                  <option value="Contractor">Contractor (ठेकेदार)</option>
                  <option value="Builder">Builder / Developer</option>
                  <option value="Architect">Architect / Civil Engineer</option>
                  <option value="Individual Home Builder">Individual Builder</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold text-xs mb-1">
                {lang === 'hi' ? 'साइट शहर' : 'Primary Site City'}
              </label>
              <select
                value={regData.preferredCity}
                onChange={(e) => setRegData({ ...regData, preferredCity: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
              >
                <option value="Bhilai">Bhilai Steel Corridor</option>
                <option value="Raipur">Raipur Industrial Zone</option>
                <option value="Bilaspur">Bilaspur Yard</option>
                <option value="Korba">Korba Heavy Zone</option>
                <option value="Raigarh">Raigarh Industrial</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs disabled:opacity-50 mt-1"
            >
              {loading ? '...' : lang === 'hi' ? 'खाता बनाएं' : 'Register Free Account'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

export default UserAuthModal;
