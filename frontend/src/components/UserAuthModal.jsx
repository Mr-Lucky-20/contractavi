import React, { useState } from 'react';
import { X, Lock, User, Mail, Phone, HardHat, AlertCircle, CheckCircle2, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { validatePhone, validateEmail } from '../utils/validation';

export const UserAuthModal = ({ isOpen, onClose, onOpenPrivacy }) => {
  const { loginUser, registerUser, loginWithWhatsApp, loading, authError, setAuthError } = useAuth();
  const { lang } = useLang();

  const [mode, setMode] = useState('login'); // 'login' | 'whatsapp' | 'register'
  const [fieldErrors, setFieldErrors] = useState({});

  // WhatsApp Login inputs
  const [waPhone, setWaPhone] = useState('');
  const [waName, setWaName] = useState('');
  const [waOtpSent, setWaOtpSent] = useState(null);
  const [waOtpInput, setWaOtpInput] = useState('');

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

  const handleSendWaCode = (e) => {
    e.preventDefault();
    setFieldErrors({});
    setAuthError(null);
    const phoneCheck = validatePhone(waPhone);
    if (!phoneCheck.isValid) {
      setFieldErrors({ waPhone: phoneCheck.error });
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setWaOtpSent(code);
    setWaOtpInput(code);
  };

  const handleVerifyWaLogin = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    if (!waOtpSent || waOtpInput.trim() !== waOtpSent) {
      setFieldErrors({ waOtp: lang === 'hi' ? 'सही 6-अंक कोड दर्ज करें।' : 'Please enter the 6-digit verification code.' });
      return;
    }
    const res = await loginWithWhatsApp({
      phone: waPhone,
      accountType: 'buyer',
      fullName: waName,
    });
    if (res.success) {
      setWaOtpSent(null);
      setWaOtpInput('');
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
        <div className="grid grid-cols-3 p-1 bg-slate-100 rounded-xl text-xs font-semibold gap-1">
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
            {lang === 'hi' ? 'ईमेल लॉगिन' : 'Email Login'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('whatsapp');
              setAuthError(null);
            }}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1 ${
              mode === 'whatsapp' ? 'bg-emerald-600 text-white shadow-xs font-bold' : 'text-emerald-700'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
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
            {lang === 'hi' ? 'नया खाता' : 'Register'}
          </button>
        </div>

        {/* Error Callout */}
        {authError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        {/* WhatsApp Login Form */}
        {mode === 'whatsapp' && (
          <div className="space-y-3.5 text-xs">
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>{lang === 'hi' ? 'WhatsApp से तुरंत लॉगिन करें' : 'Instant WhatsApp Login'}</span>
              </div>
              <p className="text-[11px] text-emerald-800">
                {lang === 'hi'
                  ? 'अपना WhatsApp मोबाइल नंबर दर्ज करें और 1 क्लिक में वेरिफाई करें।'
                  : 'Enter your WhatsApp number to sign in or create your contractor account instantly.'}
              </p>
            </div>

            {!waOtpSent ? (
              <form onSubmit={handleSendWaCode} className="space-y-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    {lang === 'hi' ? 'आपका नाम (नए यूज़र के लिए)' : 'Your Name (for new users)'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rajesh Patel"
                    value={waName}
                    onChange={(e) => setWaName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    {lang === 'hi' ? 'WhatsApp मोबाइल नंबर' : 'WhatsApp Mobile Number'} *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98261 12345"
                      value={waPhone}
                      onChange={(e) => setWaPhone(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600"
                    />
                  </div>
                  {fieldErrors.waPhone && <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.waPhone}</p>}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'WhatsApp कोड भेजें' : 'Continue with WhatsApp'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyWaLogin} className="space-y-3">
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs flex items-center justify-between">
                  <span>Verification Code: <strong className="font-mono text-sm">{waOtpSent}</strong></span>
                  <a
                    href={`https://wa.me/91${waPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Your BUILDPLUS WhatsApp Login Code is ${waOtpSent}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-700 font-bold underline"
                  >
                    Open WhatsApp
                  </a>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    {lang === 'hi' ? '6-अंक WhatsApp कोड दर्ज करें' : 'Enter 6-digit Code'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={waOtpInput}
                    onChange={(e) => setWaOtpInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-center tracking-widest text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                  {fieldErrors.waOtp && <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.waOtp}</p>}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setWaOtpSent(null)}
                    className="px-4 py-2.5 border border-slate-200 rounded-xl text-slate-600 font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl"
                  >
                    {loading ? '...' : lang === 'hi' ? 'वेरिफाई एवं लॉगिन करें' : 'Verify & Sign In'}
                  </button>
                </div>
              </form>
            )}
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
