import React, { useState } from 'react';
import { X, Lock, Building, Mail, AlertCircle, ShieldCheck, MessageCircle, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useGeo } from '../context/GeoContext';
import { useLang } from '../context/LangContext';
import { validatePhone, validateEmail } from '../utils/validation';

export const SupplierAuthModal = ({ isOpen, onClose, onSuccess }) => {
  const { loginSupplier, registerSupplier, loginWithWhatsApp, loading, authError, setAuthError } = useAuth();
  const { coordinates } = useGeo();
  const { t, lang } = useLang();

  const [mode, setMode] = useState('login'); // 'login' | 'whatsapp' | 'register'
  const [fieldErrors, setFieldErrors] = useState({});
  const [waPhone, setWaPhone] = useState('');
  const [waOtpSent, setWaOtpSent] = useState(null);
  const [waOtpInput, setWaOtpInput] = useState('');

  // Login inputs
  const [loginEmail, setLoginEmail] = useState('bhilai.steel@example.com');
  const [loginPassword, setLoginPassword] = useState('password123');

  // Register inputs
  const [regData, setRegData] = useState({
    storeName: '',
    contactPerson: '',
    contact: '',
    email: '',
    password: '',
    physicalAddress: '',
    city: 'Bhilai',
    pincode: '490026',
    gstNumber: '',
    operationalRadiusKm: 45,
    latitude: coordinates.lat,
    longitude: coordinates.lng,
  });

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    const result = await loginSupplier(loginEmail, loginPassword);
    if (result.success) {
      if (onSuccess) onSuccess();
      else onClose();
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
      setFieldErrors({ waOtp: 'Please enter the 6-digit verification code.' });
      return;
    }
    const res = await loginWithWhatsApp({ phone: waPhone, accountType: 'supplier' });
    if (res.success) {
      setWaOtpSent(null);
      setWaOtpInput('');
      if (onSuccess) onSuccess();
      else onClose();
    } else if (res.needsRegistration) {
      setRegData((prev) => ({ ...prev, contact: waPhone }));
      setMode('register');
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

    const phoneCheck = validatePhone(regData.contact);
    if (!phoneCheck.isValid) {
      setFieldErrors((prev) => ({ ...prev, contact: phoneCheck.error }));
      return;
    }

    const result = await registerSupplier({
      ...regData,
      email: emailCheck.email,
      contact: phoneCheck.formatted,
      latitude: parseFloat(regData.latitude) || coordinates.lat,
      longitude: parseFloat(regData.longitude) || coordinates.lng,
    });
    if (result.success) {
      if (onSuccess) onSuccess();
      else onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-900 max-h-[92vh] overflow-y-auto space-y-4">
        
        {/* Header */}
        <header className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg text-slate-900 leading-tight">
                {lang === 'hi' ? 'डिपो मालिक / सप्लायर डेस्क' : 'Supplier & Yard Owner Portal'}
              </h2>
              <span className="text-xs text-slate-500">
                {lang === 'hi'
                  ? 'इन्वेंटरी और दैनिक यार्ड भाव मैनेज करें'
                  : 'Manage yard inventory, spot rates & buyer RFQs'}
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
            {lang === 'hi' ? 'नया डिपो' : 'Register'}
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
                <span>{lang === 'hi' ? 'WhatsApp से शॉपकीपर लॉगिन' : 'Shopkeeper WhatsApp Login'}</span>
              </div>
              <p className="text-[11px] text-emerald-800">
                {lang === 'hi'
                  ? 'अपने रजिस्टर्ड दुकान के WhatsApp नंबर से लॉगिन करें।'
                  : 'Sign in using your registered shop WhatsApp mobile number.'}
              </p>
            </div>

            {!waOtpSent ? (
              <form onSubmit={handleSendWaCode} className="space-y-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    {lang === 'hi' ? 'WhatsApp नंबर' : 'Registered WhatsApp Number'} *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98261 12345"
                      value={waPhone}
                      onChange={(e) => setWaPhone(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  {fieldErrors.waPhone && <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.waPhone}</p>}
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5"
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
                    href={`https://wa.me/91${waPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`BUILDPLUS Shopkeeper Login Code: ${waOtpSent}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-700 font-bold underline"
                  >
                    Open WhatsApp
                  </a>
                </div>
                <input
                  type="text"
                  required
                  value={waOtpInput}
                  onChange={(e) => setWaOtpInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-center tracking-widest text-slate-900"
                />
                {fieldErrors.waOtp && <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.waOtp}</p>}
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
                    {loading ? '...' : lang === 'hi' ? 'वेरिफाई एवं लॉगिन करें' : 'Verify & Open Dashboard'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Login Form */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-3 text-xs">
            {/* Demo Helper */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 text-xs">
              <span className="font-semibold text-slate-800 block mb-1">
                {lang === 'hi' ? 'डेमो डिपो क्रेडेंशियल्स:' : 'Demo Yard Credentials:'}
              </span>
              <div>Email: <strong className="text-slate-900">bhilai.steel@example.com</strong></div>
              <div>Password: <strong className="text-slate-900">password123</strong></div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold text-xs mb-1">
                {lang === 'hi' ? 'रजिस्टर्ड ईमेल' : 'Registered Email'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold text-xs mb-1">
                {lang === 'hi' ? 'पासवर्ड' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs disabled:opacity-50"
              >
                {loading ? '...' : lang === 'hi' ? 'डिपो डेस्क में प्रवेश करें' : 'Sign In to Yard Desk'}
              </button>
            </div>
          </form>
        )}

        {/* Register Form */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold text-xs mb-1">
                {lang === 'hi' ? 'डिपो / फर्म का नाम' : 'Depot / Firm Name'} *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Raipur Steel & Cement Depot"
                value={regData.storeName}
                onChange={(e) => setRegData({ ...regData, storeName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'मैनेजर का नाम' : 'Manager Name'} *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Manager"
                  value={regData.contactPerson}
                  onChange={(e) => setRegData({ ...regData, contactPerson: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'फोन नंबर' : 'Phone'} *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98261 12345"
                  value={regData.contact}
                  onChange={(e) => setRegData({ ...regData, contact: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
                {fieldErrors.contact && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.contact}</p>
                )}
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
                  placeholder="yard@domain.com"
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
            </div>

            <div>
              <label className="block text-slate-700 font-semibold text-xs mb-1">
                {lang === 'hi' ? 'यार्ड का पता' : 'Physical Yard Address'} *
              </label>
              <input
                type="text"
                required
                placeholder="Plot/Gala Number, Road, Industrial Area"
                value={regData.physicalAddress}
                onChange={(e) => setRegData({ ...regData, physicalAddress: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'शहर' : 'City'} *
                </label>
                <input
                  type="text"
                  required
                  value={regData.city}
                  onChange={(e) => setRegData({ ...regData, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'पिनकोड' : 'Pincode'} *
                </label>
                <input
                  type="text"
                  required
                  value={regData.pincode}
                  onChange={(e) => setRegData({ ...regData, pincode: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'डिलीवरी दायरा (किमी)' : 'Delivery Radius (km)'}
                </label>
                <input
                  type="number"
                  min="5"
                  max="150"
                  value={regData.operationalRadiusKm}
                  onChange={(e) => setRegData({ ...regData, operationalRadiusKm: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  GSTIN ({lang === 'hi' ? 'वैकल्पिक' : 'Optional'})
                </label>
                <input
                  type="text"
                  placeholder="22AAAAA0000A1Z5"
                  value={regData.gstNumber}
                  onChange={(e) => setRegData({ ...regData, gstNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs disabled:opacity-50"
              >
                {loading ? '...' : lang === 'hi' ? 'डिपो रजिस्ट्रेशन पूरा करें' : 'Complete Depot Registration'}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};

export default SupplierAuthModal;
