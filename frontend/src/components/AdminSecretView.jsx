import React, { useState } from 'react';
import {
  ShieldAlert,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Store,
  TrendingUp,
  RefreshCw,
  LogOut,
  Building,
  Sliders,
  DollarSign,
  ArrowLeft,
  Key,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MANDI_BENCHMARKS } from './MandiSpotGrid';

export const AdminSecretView = ({ vendors = [], onRefreshVendors, onExitAdmin }) => {
  const { admin, isAdminAuthenticated, loginAdmin, logoutAdmin } = useAuth();

  const [secretKey, setSecretKey] = useState('');
  const [adminUsername, setAdminUsername] = useState('admin@buildplus.cg');
  const [errorMsg, setErrorMsg] = useState(null);

  // Editable Mandi state for demo admin control
  const [benchmarks, setBenchmarks] = useState(MANDI_BENCHMARKS);
  const [editingHub, setEditingHub] = useState(null);
  const [newPrice, setNewPrice] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(null);

  // Local vendor status overrides (for live admin simulation)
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

  // 1. If not authenticated, render the Secret Login Screen
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-white">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
          
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-white">BUILDPLUS Master Admin</h1>
                <span className="text-[11px] text-slate-400">Restricted Internal Control URL</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs text-slate-400 hover:text-white"
            >
              Exit
            </button>
          </div>

          <div className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-xl text-xs text-orange-300">
            <strong>Secret Access Passkey:</strong> Use <code className="bg-slate-800 px-1.5 py-0.5 rounded text-white font-mono">CG_ADMIN_2026</code> to unlock root administration privileges.
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-500/20 border border-rose-500/40 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Admin Email / Handle
              </label>
              <input
                type="text"
                required
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Master Secret Passkey *
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="Enter secret key..."
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition-colors shadow-lg"
            >
              Authenticate Root Session
            </button>
          </form>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Marketplace</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  // 2. Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      
      {/* Admin Top Header */}
      <header className="bg-slate-900 border-b border-slate-800 py-3.5 px-4 sm:px-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-500 text-slate-950 flex items-center justify-center font-black text-sm">
              BP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-white text-sm sm:text-base">
                  BUILDPLUS <span className="text-orange-400">Root Admin Console</span>
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-[10px] font-mono font-bold">
                  SUPERUSER
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Logged in as {admin?.username} • Secret Gateway
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
            >
              View Public Site
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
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
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {/* Overview Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-xs text-slate-400 font-medium">Registered Depots</span>
            <div className="text-2xl font-black text-white">{vendors.length}</div>
            <span className="text-[10px] text-emerald-400">100% active in DB</span>
          </div>

          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-xs text-slate-400 font-medium">Industrial Corridors</span>
            <div className="text-2xl font-black text-white">5 Hubs</div>
            <span className="text-[10px] text-slate-400">Bhilai, Raipur, BSP, Korba, Raigarh</span>
          </div>

          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-xs text-slate-400 font-medium">Spot Commodities</span>
            <div className="text-2xl font-black text-orange-400">5 Classes</div>
            <span className="text-[10px] text-slate-400">Steel, Cement, Sand, Aggregate, Bricks</span>
          </div>

          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-xs text-slate-400 font-medium">Weighbridge API</span>
            <div className="text-2xl font-black text-emerald-400">ONLINE</div>
            <span className="text-[10px] text-emerald-400">Zero latency</span>
          </div>
        </div>

        {/* 1. Mandi Spot Rate Master Editor */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-orange-400" />
                <span>Chhattisgarh Mandi Benchmark Master Controller</span>
              </h2>
              <p className="text-xs text-slate-400">
                Override published benchmark spot rates displayed across public user banners
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {benchmarks.map((item) => (
              <div
                key={item.category}
                className="p-3 bg-slate-800/80 border border-slate-700/80 rounded-xl space-y-2 text-xs"
              >
                <div className="flex items-center justify-between font-semibold text-slate-300">
                  <span>{item.category}</span>
                  <span className="text-[10px] text-slate-400">{item.hub.split(' ')[0]}</span>
                </div>

                <div className="text-lg font-bold text-white">
                  {item.price}
                  <span className="text-[11px] text-slate-400 ml-1 font-normal">/ {item.unit}</span>
                </div>

                {editingHub === item.category ? (
                  <div className="flex items-center gap-1.5 pt-1">
                    <input
                      type="text"
                      placeholder="e.g. ₹53,000"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdatePrice(item.category)}
                      className="px-2 py-1 bg-orange-600 rounded text-white text-[10px] font-bold"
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
                    className="w-full py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] font-semibold"
                  >
                    Edit Benchmark
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 2. Registered Depot Manager & Verification Overrides */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-white flex items-center gap-2">
                <Store className="w-4 h-4 text-orange-400" />
                <span>Depot Registry & Verification Authority</span>
              </h2>
              <p className="text-xs text-slate-400">
                Authorize, verify, or revoke supplier credentials across Chhattisgarh
              </p>
            </div>
            <button
              type="button"
              onClick={onRefreshVendors}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Yards</span>
            </button>
          </div>

          <div className="border border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/80 border-b border-slate-800 text-[11px] font-semibold text-slate-400">
                <tr>
                  <th className="py-2.5 px-3">Yard Depot Name</th>
                  <th className="py-2.5 px-3">City & Address</th>
                  <th className="py-2.5 px-3">Manager Contact</th>
                  <th className="py-2.5 px-3">GSTIN</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {vendors.map((vendor) => {
                  const isVerified =
                    vendorStatuses[vendor._id] !== undefined
                      ? vendorStatuses[vendor._id]
                      : true;

                  return (
                    <tr key={vendor._id} className="hover:bg-slate-800/50">
                      <td className="py-3 px-3 font-semibold text-white">
                        {vendor.storeName}
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        {vendor.city} ({vendor.pincode})
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        {vendor.contactPerson} • {vendor.contact}
                      </td>
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                        {vendor.gstNumber || 'N/A'}
                      </td>
                      <td className="py-3 px-3">
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>VERIFIED</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            <span>SUSPENDED</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => toggleVendorVerification(vendor._id)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                            isVerified
                              ? 'bg-rose-600/20 hover:bg-rose-600/30 text-rose-300'
                              : 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300'
                          }`}
                        >
                          {isVerified ? 'Suspend Yard' : 'Verify Yard'}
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
