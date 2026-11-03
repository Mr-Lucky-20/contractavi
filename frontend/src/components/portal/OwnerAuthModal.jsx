import React, { useState } from 'react';
import { X, Lock, Building, Mail, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useGeo } from '../../context/GeoContext';
import { validatePhone, validateEmail } from '../../utils/validation';

export const OwnerAuthModal = ({ isOpen, onClose }) => {
  const { login, register, loading, authError, setAuthError } = useAuth();
  const { coordinates } = useGeo();

  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [fieldErrors, setFieldErrors] = useState({});

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('bhilai.steel@example.com');
  const [loginPassword, setLoginPassword] = useState('password123');

  // Register Form State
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
    const result = await login(loginEmail, loginPassword);
    if (result.success) {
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

    const phoneCheck = validatePhone(regData.contact);
    if (!phoneCheck.isValid) {
      setFieldErrors((prev) => ({ ...prev, contact: phoneCheck.error }));
      return;
    }

    const result = await register({
      ...regData,
      email: emailCheck.email,
      contact: phoneCheck.formatted,
      latitude: parseFloat(regData.latitude) || coordinates.lat,
      longitude: parseFloat(regData.longitude) || coordinates.lng,
    });
    if (result.success) {
      onClose();
    }
  };

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#18191B]/60"
    >
      <div className="relative w-full max-w-md bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs shadow-lg p-5 sm:p-6 text-[#18191B] max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <header className="flex items-center justify-between pb-3 border-b border-[#D6D3CD] mb-4 font-mono">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#18191B] rounded-xs flex items-center justify-center text-[#C26E2D]">
              <Building className="w-4 h-4" />
            </div>
            <div>
              <h2 id="auth-modal-title" className="font-headline font-bold text-base sm:text-lg text-[#18191B]">
                Supplier Yard Portal
              </h2>
              <span className="text-[10px] text-[#5C5E62] uppercase tracking-wider">
                Direct Yard Inventory Management
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 border border-[#D6D3CD] rounded-xs text-[#5C5E62] hover:text-[#18191B] hover:bg-[#FAF9F5] transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Tab switch */}
        <nav
          aria-label="Authentication Mode"
          className="grid grid-cols-2 border border-[#D6D3CD] p-0.5 rounded-xs bg-[#FAF9F5] mb-4 font-mono text-xs"
        >
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setAuthError(null);
              setFieldErrors({});
            }}
            className={`py-1.5 uppercase font-bold rounded-xs transition-colors ${
              mode === 'login' ? 'bg-[#18191B] text-[#FAF9F5]' : 'text-[#5C5E62] hover:text-[#18191B]'
            }`}
          >
            Supplier Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setAuthError(null);
              setFieldErrors({});
            }}
            className={`py-1.5 uppercase font-bold rounded-xs transition-colors ${
              mode === 'register' ? 'bg-[#18191B] text-[#FAF9F5]' : 'text-[#5C5E62] hover:text-[#18191B]'
            }`}
          >
            Register Yard
          </button>
        </nav>

        {/* Error Callout */}
        {authError && (
          <div className="p-2.5 mb-3 bg-[#FFEBEE] border border-[#EF9A9A] rounded-xs text-[#BA2525] text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        {/* Mode: LOGIN */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-3 font-mono text-xs">
            {/* Demo credentials tip */}
            <aside aria-label="Demo Supplier Credentials" className="p-3 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs text-[11px] text-[#5C5E62]">
              <span className="font-bold text-[#18191B] uppercase block mb-1">
                Demo Yard Credentials:
              </span>
              <div>Email: <strong className="text-[#18191B]">bhilai.steel@example.com</strong></div>
              <div>Password: <strong className="text-[#18191B]">password123</strong></div>
              <div className="text-[10px] text-[#8C8F94] mt-1">
                (Or: mahanadi.materials@example.com / password123)
              </div>
            </aside>

            <fieldset className="border-0 p-0 m-0 space-y-3">
              <legend className="sr-only">Supplier Login Credentials</legend>
              <div>
                <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                  Registered Depot Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8C8F94] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full pl-8 pr-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                  Account Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C8F94] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-8 pr-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
              </div>
            </fieldset>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-[#18191B] hover:bg-[#C26E2D] text-[#FAF9F5] uppercase tracking-wider font-bold rounded-xs transition-colors disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Sign In To Supplier Yard'}
              </button>
            </div>
          </form>
        )}

        {/* Mode: REGISTER */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3 font-mono text-xs">
            <fieldset className="border-0 p-0 m-0 space-y-2.5">
              <legend className="sr-only">Supplier Yard Registration Details</legend>

              <div>
                <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                  Yard Depot / Firm Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Raipur Steel & Aggregate Depot"
                  value={regData.storeName}
                  onChange={(e) => setRegData({ ...regData, storeName: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    Yard Manager Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Manager Name"
                    value={regData.contactPerson}
                    onChange={(e) => setRegData({ ...regData, contactPerson: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98261 12345"
                    value={regData.contact}
                    onChange={(e) => {
                      setRegData({ ...regData, contact: e.target.value });
                      if (fieldErrors.contact) setFieldErrors((p) => ({ ...p, contact: null }));
                    }}
                    className={`w-full px-2.5 py-1.5 border rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none ${
                      fieldErrors.contact ? 'border-[#EF9A9A] bg-red-50/20' : 'border-[#D6D3CD] focus:border-[#18191B]'
                    }`}
                  />
                  {fieldErrors.contact && (
                    <p className="text-[10px] text-[#BA2525] mt-1 font-semibold">
                      {fieldErrors.contact}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    Login Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="depot@domain.com"
                    value={regData.email}
                    onChange={(e) => {
                      setRegData({ ...regData, email: e.target.value });
                      if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: null }));
                    }}
                    className={`w-full px-2.5 py-1.5 border rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none ${
                      fieldErrors.email ? 'border-[#EF9A9A] bg-red-50/20' : 'border-[#D6D3CD] focus:border-[#18191B]'
                    }`}
                  />
                  {fieldErrors.email && (
                    <p className="text-[10px] text-[#BA2525] mt-1 font-semibold">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={regData.password}
                    onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                  Physical Yard Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Plot/Gala Number, Road, Industrial Area"
                  value={regData.physicalAddress}
                  onChange={(e) => setRegData({ ...regData, physicalAddress: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={regData.city}
                    onChange={(e) => setRegData({ ...regData, city: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    value={regData.pincode}
                    onChange={(e) => setRegData({ ...regData, pincode: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    Corridor Radius (km)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="150"
                    value={regData.operationalRadiusKm}
                    onChange={(e) => setRegData({ ...regData, operationalRadiusKm: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    GST Number (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="22AAAAA0000A1Z5"
                    value={regData.gstNumber}
                    onChange={(e) => setRegData({ ...regData, gstNumber: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
              </div>
            </fieldset>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-[#18191B] hover:bg-[#C26E2D] text-[#FAF9F5] uppercase tracking-wider font-bold rounded-xs transition-colors disabled:opacity-50"
              >
                {loading ? 'Registering Yard...' : 'Complete Depot Registration'}
              </button>
            </div>
          </form>
        )}

        <footer className="mt-4 pt-3 border-t border-[#D6D3CD] flex items-center gap-2 text-[10px] font-mono text-[#5C5E62]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#1E7B45]" />
          <span>Chhattisgarh Registered Civil Suppliers Network</span>
        </footer>
      </div>
    </section>
  );
};

export default OwnerAuthModal;
