import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Store,
  TrendingUp,
  RefreshCw,
  LogOut,
  ArrowLeft,
  Key,
  Lock,
  Layers,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MANDI_BENCHMARKS } from './MandiSpotGrid';

export const AdminSecretView = ({ vendors = [], onRefreshVendors, onExitAdmin }) => {
  const { admin, isAdminAuthenticated, loginAdmin, logoutAdmin } = useAuth();

  const [secretKey, setSecretKey] = useState('');
  const [adminUsername, setAdminUsername] = useState('admin@buildplus.cg');
  const [errorMsg, setErrorMsg] = useState(null);

  const [benchmarks, setBenchmarks] = useState(MANDI_BENCHMARKS);
  const [editingHub, setEditingHub] = useState(null);
  const [newPrice, setNewPrice] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(null);
  const [vendorStatuses, setVendorStatuses] = useState({});

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = loginAdmin(secretKey, adminUsername);
    if (!res.success) {
      setErrorMsg(res.message);
    }
  };

  const toggleVendorVerification = (vendorId) => {
    setVendorStatuses((prev) => {
      const current = prev[vendorId] !== undefined ? prev[vendorId] : true;
      return { ...prev, [vendorId]: !current };
    });
    setSaveSuccess(`Updated verification status for depot #${vendorId.slice(-4)}`);
    setTimeout(() => setSaveSuccess(null), 3000);
  };

  const handleUpdatePrice = (cat) => {
    if (!newPrice) return;
    setBenchmarks((prev) =>
      prev.map((b) => (b.category === cat ? { ...b, price: newPrice } : b))
    );
    setEditingHub(null);
    setNewPrice('');
    setSaveSuccess(`Updated spot rate benchmark for ${cat}`);
    setTimeout(() => setSaveSuccess(null), 3000);
  };

  // 1. Secret Admin Login Screen (Clean BUILDPLUS Light Editorial Style, No Exposed Passkey)
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex flex-col items-center justify-center p-4 text-slate-900">
        <div className="w-full max-w-md bg-white border border-slate-200 shadow-lg p-6 sm:p-8 space-y-5">
          
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <img src="/buildplus-logo.jpg" alt="BUILDPLUS" className="h-9 w-auto object-contain" />
              <div>
                <h1 className="font-extrabold text-base sm:text-lg text-slate-950 tracking-tight uppercase">
                  BUILD<span className="text-orange-600">PLUS</span> ADMIN
                </h1>
                <span className="text-[11px] text-slate-500 font-medium">
                  Restricted Control Gateway
                </span>
              </div>
            </div>
            <div className="w-9 h-9 bg-[#FDF3EF] text-orange-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Admin Email / Handle
              </label>
              <input
                type="text"
                required
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Master Secret Passkey *
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="Enter admin passkey..."
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold uppercase tracking-wider transition-colors"
            >
              Sign In to Admin Console
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs text-slate-600 hover:text-slate-950 font-semibold inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Marketplace</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  // 2. Authenticated Admin Dashboard (Clean BUILDPLUS Light SaaS Style)
  return (
    <div className="min-h-screen bg-[#FAF9F7] text-slate-900 flex flex-col">
      
      {/* Admin Top Header */}
      <header className="bg-white border-b border-slate-200 py-3.5 px-4 sm:px-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/buildplus-logo.jpg" alt="BUILDPLUS" className="h-8 w-auto object-contain" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-slate-950 text-sm sm:text-base uppercase tracking-tight">
                  BUILD<span className="text-orange-600">PLUS</span> Admin Console
                </h1>
                <span className="px-2 py-0.5 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[10px] font-bold uppercase">
                  ROOT
                </span>
              </div>
              <span className="text-[11px] text-slate-500">
                Signed in as {admin?.username}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 transition-colors"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 w-full">
        
        {saveSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {/* Overview KPI Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 sm:p-5 bg-white border border-slate-200 flex items-start justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Registered Depots</span>
              <div className="text-2xl font-extrabold text-slate-950 mt-1">{vendors.length}</div>
              <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">Active in Atlas DB</span>
            </div>
            <div className="w-9 h-9 bg-[#FDF3EF] text-orange-600 flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
          </div>

          <div className="p-4 sm:p-5 bg-white border border-slate-200 flex items-start justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Industrial Hubs</span>
              <div className="text-2xl font-extrabold text-slate-950 mt-1">5 Hubs</div>
              <span className="text-[11px] text-slate-500 mt-1 block">Bhilai, Raipur, BSP, Korba, RGH</span>
            </div>
            <div className="w-9 h-9 bg-slate-100 text-slate-700 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
          </div>

          <div className="p-4 sm:p-5 bg-white border border-slate-200 flex items-start justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Commodities</span>
              <div className="text-2xl font-extrabold text-orange-600 mt-1">5 Classes</div>
              <span className="text-[11px] text-slate-500 mt-1 block">Steel, Cement, Sand, Gitti, Bricks</span>
            </div>
            <div className="w-9 h-9 bg-[#FDF3EF] text-orange-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>

          <div className="p-4 sm:p-5 bg-[#163A5F] text-white flex items-start justify-between">
            <div>
              <span className="text-xs text-slate-300 font-medium">System Health</span>
              <div className="text-2xl font-extrabold text-white mt-1">ONLINE</div>
              <span className="text-[11px] text-emerald-300 font-semibold mt-1 block">API & DB Connected</span>
            </div>
            <div className="w-9 h-9 bg-white/10 text-orange-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* 1. Mandi Spot Rate Master Editor */}
        <div className="bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="font-bold text-base text-slate-950 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-600" />
              <span>Chhattisgarh Mandi Benchmark Controller</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review and adjust regional benchmark spot prices
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {benchmarks.map((item) => (
              <div
                key={item.category}
                className="p-3.5 bg-[#FAF9F7] border border-slate-200 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between font-bold text-slate-800">
                  <span>{item.category}</span>
                  <span className="text-[10px] text-slate-500 font-medium">{item.hub.split(' ')[0]}</span>
                </div>

                <div className="text-lg font-extrabold text-slate-950">
                  {item.price}
                  <span className="text-[11px] text-slate-500 ml-1 font-normal">/ {item.unit}</span>
                </div>

                {editingHub === item.category ? (
                  <div className="flex items-center gap-1.5 pt-1">
                    <input
                      type="text"
                      placeholder="e.g. ₹53,000"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-orange-600"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdatePrice(item.category)}
                      className="px-2.5 py-1.5 bg-orange-600 text-white text-[10px] font-bold uppercase"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHub(item.category);
                      setNewPrice(item.price);
                    }}
                    className="w-full py-1.5 bg-white border border-slate-300 hover:border-slate-900 text-slate-800 text-[11px] font-bold transition-colors"
                  >
                    Edit Rate
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 2. Registered Depot Manager & Verification Overrides */}
        <div className="bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-bold text-base text-slate-950 flex items-center gap-2">
                <Store className="w-4 h-4 text-orange-600" />
                <span>Depot Registry & Verification</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Verify or suspend supplier depots across Chhattisgarh
              </p>
            </div>
            <button
              type="button"
              onClick={onRefreshVendors}
              className="self-start sm:self-center px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Yards</span>
            </button>
          </div>

          <div className="border border-slate-200 overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead className="bg-[#FAF9F7] border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                <tr>
                  <th className="py-2.5 px-3">Yard Depot Name</th>
                  <th className="py-2.5 px-3">City & Pincode</th>
                  <th className="py-2.5 px-3">Owner & Contact</th>
                  <th className="py-2.5 px-3">GSTIN</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendors.map((vendor) => {
                  const isVerified =
                    vendorStatuses[vendor._id] !== undefined
                      ? vendorStatuses[vendor._id]
                      : true;

                  return (
                    <tr key={vendor._id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3 font-bold text-slate-950">
                        {vendor.storeName}
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {vendor.city} ({vendor.pincode})
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {vendor.contactPerson} • {vendor.contact}
                      </td>
                      <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                        {vendor.gstNumber || 'N/A'}
                      </td>
                      <td className="py-3 px-3">
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>VERIFIED</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold">
                            <AlertTriangle className="w-3 h-3" />
                            <span>SUSPENDED</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => toggleVendorVerification(vendor._id)}
                          className={`px-3 py-1.5 text-xs font-bold border transition-colors ${
                            isVerified
                              ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-700'
                              : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700'
                          }`}
                        >
                          {isVerified ? 'Suspend' : 'Verify'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
};

export default AdminSecretView;
