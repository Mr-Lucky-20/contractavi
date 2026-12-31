import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  BarChart3,
  LayoutDashboard,
  Package,
  Truck,
  Phone,
  MessageCircle,
  Download,
  IndianRupee,
  Coins,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MANDI_BENCHMARKS } from './MandiSpotGrid';
import SalesAnalyticsDashboard from './SalesAnalyticsDashboard';
import BuildPlusLogo from './BuildPlusLogo';
import BuildCoinIcon from './BuildCoinIcon';
import api from '../services/api';

const formatINR = (val) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(val) || 0);

const STATUS_STYLE = {
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Confirmed: 'bg-[#FDF3EF] text-orange-700 border-orange-200',
  Dispatched: 'bg-sky-50 text-sky-700 border-sky-200',
  Quoted: 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-slate-100 text-slate-700 border-slate-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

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

  const [adminTab, setAdminTab] = useState(() =>
    typeof window !== 'undefined' && window.location.pathname.includes('/analytics')
      ? 'analytics'
      : 'overview'
  );

  // Live platform analytics for the Moveon-style overview
  const [overviewData, setOverviewData] = useState(null);
  const [selectedOrderIdx, setSelectedOrderIdx] = useState(0);
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [rewardForm, setRewardForm] = useState({
    coinsPerBuyerReferral: 20,
    coinsPerSupplierReferral: 40,
    coinsPerRupee: 4,
    minRedeemCoins: 20,
  });
  const [rewardSaving, setRewardSaving] = useState(false);

  const fetchRewardConfig = useCallback(async () => {
    try {
      const res = await api.get('/rewards/config');
      if (res.data?.success && res.data?.config) {
        setRewardForm({
          coinsPerBuyerReferral: res.data.config.coinsPerBuyerReferral,
          coinsPerSupplierReferral: res.data.config.coinsPerSupplierReferral,
          coinsPerRupee: res.data.config.coinsPerRupee,
          minRedeemCoins: res.data.config.minRedeemCoins,
        });
      }
    } catch {}
  }, []);

  const handleSaveRewardConfig = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('buildplus_admin_token');
    if (!token) return;
    setRewardSaving(true);
    try {
      const res = await api.put('/rewards/config', rewardForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success) {
        setSaveSuccess('Updated BP Coin referral rewards & exchange rate.');
        setTimeout(() => setSaveSuccess(null), 3500);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update coin settings.');
    } finally {
      setRewardSaving(false);
    }
  };

  const fetchOverviewAnalytics = useCallback(async () => {
    const token = localStorage.getItem('buildplus_admin_token');
    if (!token) return;
    try {
      const res = await api.get('/analytics/admin', {
        params: { dateRange: 'all', category: 'all' },
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success) {
        setOverviewData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load admin overview analytics:', err);
    }
  }, []);

  useEffect(() => {
    if (isAdminAuthenticated) {
      fetchOverviewAnalytics();
      fetchRewardConfig();
    }
  }, [isAdminAuthenticated, fetchOverviewAnalytics, fetchRewardConfig]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await loginAdmin(secretKey, adminUsername);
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

  const ordersLog = useMemo(() => overviewData?.ordersLog || [], [overviewData]);
  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'All') return ordersLog;
    return ordersLog.filter((o) => o.status === orderStatusFilter);
  }, [ordersLog, orderStatusFilter]);

  const activeOrder = ordersLog[selectedOrderIdx] || ordersLog[0] || null;
  const kpis = overviewData?.kpis || {
    totalRevenue: 0,
    netProfit: 0,
    profitMarginPct: 0,
    totalOrders: 0,
    totalUnitsSold: 0,
    averageOrderValue: 0,
  };

  const cityDistribution = useMemo(() => {
    const hubs = ['Bhilai', 'Raipur', 'Bilaspur', 'Korba', 'Raigarh'];
    return hubs.map((city) => {
      const count = vendors.filter((v) =>
        String(v.city || '').toLowerCase().includes(city.toLowerCase())
      ).length;
      return { city, count };
    });
  }, [vendors]);

  const maxCityCount = Math.max(1, ...cityDistribution.map((c) => c.count));

  // 1. Secret Admin Login Screen (Clean BUILDPLUS Light Editorial Style)
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex flex-col items-center justify-center p-4 text-slate-900">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <BuildPlusLogo size="md" />
              <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
                Admin Control
              </span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-[#FDF3EF] text-orange-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Administrator Email
              </label>
              <input
                type="email"
                required
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F7] border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-orange-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Root Passkey
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="Enter admin passkey"
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF9F7] border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-orange-600"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Authenticate Session
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 hover:text-orange-600 font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Marketplace</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Sparkline SVG points for Revenue Card
  const monthlySeries = overviewData?.monthlySeries || [];
  const sparkValues = monthlySeries.length
    ? monthlySeries.map((m) => m.revenue)
    : [12000, 18500, 15000, 26000, 22000, 31000];
  const maxSpark = Math.max(1, ...sparkValues);
  const sparkPoints = sparkValues
    .map((v, i) => {
      const x = sparkValues.length === 1 ? 110 : (i / (sparkValues.length - 1)) * 220;
      const y = 52 - (v / maxSpark) * 42;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const marginPct = Math.min(100, Math.max(0, Number(kpis.profitMarginPct) || 0));
  const arcLen = 157; // semi-circle radius 50 -> pi*50
  const arcDash = (marginPct / 100) * arcLen;

  const verifiedCount = vendors.filter(
    (v) => (vendorStatuses[v._id] !== undefined ? vendorStatuses[v._id] : true)
  ).length;
  const verifiedPct = vendors.length > 0 ? Math.round((verifiedCount / vendors.length) * 100) : 100;

  // 2. Authenticated Moveon-Style Admin Dashboard in BUILDPLUS Palette
  return (
    <div className="min-h-screen bg-[#FAF9F7] text-slate-900 flex flex-col">
      {/* Top Floating Pill Navigation */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200 py-3 px-3 sm:px-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <BuildPlusLogo size="md" />
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[10px] font-bold uppercase">
              Admin
            </span>
          </div>

          {/* Center Floating Pill Nav (scrollable on mobile) */}
          <nav className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1 bg-[#FAF9F7] border border-slate-200 rounded-full p-1 overflow-x-auto">
            {[
              { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'analytics', label: 'Analytics & Excel', icon: BarChart3 },
              { id: 'depots', label: 'Depots', icon: Store },
              { id: 'mandi', label: 'Mandi Rates', icon: TrendingUp },
              { id: 'rewards', label: 'Coins & Rewards', icon: Coins },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = adminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAdminTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-slate-950 shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-orange-600' : 'text-slate-500'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Admin Actions */}
          <div className="order-2 lg:order-3 flex items-center gap-2">
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-3 py-1.5 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 transition-colors"
            >
              Public Site
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF9F7] border border-slate-200">
              <div className="w-6 h-6 rounded-full bg-[#163A5F] text-white text-[10px] font-extrabold flex items-center justify-center">
                A
              </div>
              <div className="leading-tight">
                <div className="text-[11px] font-bold text-slate-900 truncate max-w-[110px]">
                  {admin?.username || 'admin@buildplus.cg'}
                </div>
                <div className="text-[9px] font-bold text-orange-600 uppercase">ROOT ADMIN</div>
              </div>
            </div>
            <button
              type="button"
              onClick={logoutAdmin}
              className="p-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6 w-full">
        {saveSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {adminTab === 'analytics' ? (
          <SalesAnalyticsDashboard scope="admin" />
        ) : adminTab === 'rewards' ? (
          /* BP Coin Rewards & Exchange Rate Controller */
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5 max-w-3xl">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <BuildCoinIcon size={44} />
              <div>
                <h2 className="font-extrabold text-base sm:text-lg text-slate-950">
                  BP Coin Referral &amp; Exchange Controller
                </h2>
                <p className="text-xs text-slate-500">
                  Control how many coins users earn per referral and how much each coin is worth in ₹.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveRewardConfig} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Coins per Buyer Referral
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={rewardForm.coinsPerBuyerReferral}
                    onChange={(e) => setRewardForm({ ...rewardForm, coinsPerBuyerReferral: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F7] border border-slate-300 font-bold text-slate-950 focus:outline-none focus:border-orange-600"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Worth ₹{(rewardForm.coinsPerBuyerReferral / Math.max(0.1, rewardForm.coinsPerRupee)).toFixed(2)} per invite
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Coins per Supplier Referral
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={rewardForm.coinsPerSupplierReferral}
                    onChange={(e) => setRewardForm({ ...rewardForm, coinsPerSupplierReferral: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F7] border border-slate-300 font-bold text-slate-950 focus:outline-none focus:border-orange-600"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Worth ₹{(rewardForm.coinsPerSupplierReferral / Math.max(0.1, rewardForm.coinsPerRupee)).toFixed(2)} per depot invite
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Exchange Rate: Coins = ₹1
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    value={rewardForm.coinsPerRupee}
                    onChange={(e) => setRewardForm({ ...rewardForm, coinsPerRupee: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F7] border border-slate-300 font-bold text-slate-950 focus:outline-none focus:border-orange-600"
                  />
                  <span className="text-[11px] text-orange-600 font-semibold mt-1 block">
                    1 BP Coin = ₹{(1 / Math.max(0.1, rewardForm.coinsPerRupee)).toFixed(2)}
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Minimum Coins to Exchange
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={rewardForm.minRedeemCoins}
                    onChange={(e) => setRewardForm({ ...rewardForm, minRedeemCoins: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F7] border border-slate-300 font-bold text-slate-950 focus:outline-none focus:border-orange-600"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Min redemption = ₹{(rewardForm.minRedeemCoins / Math.max(0.1, rewardForm.coinsPerRupee)).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={rewardSaving}
                className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider disabled:opacity-60"
              >
                {rewardSaving ? 'Saving...' : 'Save Coin Settings'}
              </button>
            </form>
          </div>
        ) : adminTab === 'depots' ? (
          /* Full Depot Registry Tab */
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-bold text-base text-slate-950 flex items-center gap-2">
                  <Store className="w-4 h-4 text-orange-600" />
                  <span>Depot Registry &amp; Verification ({vendors.length})</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verify or suspend supplier depots across Chhattisgarh
                </p>
              </div>
              <button
                type="button"
                onClick={onRefreshVendors}
                className="self-start sm:self-center px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Yards</span>
              </button>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead className="bg-[#FAF9F7] border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                  <tr>
                    <th className="py-3 px-3.5">Yard Depot Name</th>
                    <th className="py-3 px-3.5">City &amp; Pincode</th>
                    <th className="py-3 px-3.5">Owner &amp; Contact</th>
                    <th className="py-3 px-3.5">GSTIN</th>
                    <th className="py-3 px-3.5">Status</th>
                    <th className="py-3 px-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vendors.map((vendor) => {
                    const isVerified =
                      vendorStatuses[vendor._id] !== undefined ? vendorStatuses[vendor._id] : true;
                    return (
                      <tr key={vendor._id} className="hover:bg-[#FAF9F7]">
                        <td className="py-3 px-3.5 font-bold text-slate-900">{vendor.storeName}</td>
                        <td className="py-3 px-3.5 text-slate-600">
                          {vendor.city} ({vendor.pincode})
                        </td>
                        <td className="py-3 px-3.5 text-slate-600">
                          {vendor.contactPerson} • {vendor.contact}
                        </td>
                        <td className="py-3 px-3.5 font-mono text-[11px] text-slate-500">
                          {vendor.gstNumber || 'N/A'}
                        </td>
                        <td className="py-3 px-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                              isVerified
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {isVerified ? 'Verified' : 'Suspended'}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => toggleVendorVerification(vendor._id)}
                            className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                              isVerified
                                ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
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
        ) : adminTab === 'mandi' ? (
          /* Mandi Benchmark Controller Tab */
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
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
                  className="p-4 bg-[#FAF9F7] border border-slate-200 rounded-xl space-y-2 text-xs"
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
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-orange-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleUpdatePrice(item.category)}
                        className="px-2.5 py-1.5 rounded-lg bg-orange-600 text-white text-[10px] font-bold uppercase"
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
                      className="w-full py-1.5 rounded-lg bg-white border border-slate-300 hover:border-slate-900 text-slate-800 text-[11px] font-bold transition-colors"
                    >
                      Edit Rate
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* MOVEON-STYLE OVERVIEW DASHBOARD (BUILDPLUS PALETTE) */
          <>
            {/* Top 3-Column Bento Showcase */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {/* LEFT: Active Order Dispatch Card + Performance + Supplier */}
              <div className="lg:col-span-4 flex flex-col gap-3">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-base text-slate-950 tracking-tight">
                      {activeOrder ? activeOrder.invoiceId : `#BP-DEPOTS`}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        STATUS_STYLE[activeOrder?.status] || 'bg-[#FDF3EF] text-orange-700 border-orange-200'
                      }`}
                    >
                      {activeOrder?.status || 'Live Atlas'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                    <span>{activeOrder ? `${activeOrder.itemsCount} item(s)` : `${vendors.length} Depots`}</span>
                    <span>{activeOrder ? activeOrder.paymentMethod : 'Chhattisgarh'}</span>
                    <span>{activeOrder ? formatINR(activeOrder.grandTotal) : 'Active'}</span>
                  </div>

                  {/* Route Progress Bar */}
                  <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#163A5F] rounded-full"
                      style={{
                        width:
                          activeOrder?.status === 'Delivered'
                            ? '100%'
                            : activeOrder?.status === 'Dispatched'
                            ? '75%'
                            : activeOrder?.status === 'Confirmed'
                            ? '50%'
                            : '30%',
                      }}
                    />
                  </div>

                  <div className="space-y-1 text-xs pt-1">
                    <div className="flex items-center gap-2 text-slate-700 font-semibold truncate">
                      <span className="w-2 h-2 rounded-sm bg-orange-600 shrink-0" />
                      <span className="truncate">{activeOrder?.supplierName || vendors[0]?.storeName || 'Regional Depot'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 truncate">
                      <span className="w-2 h-2 rounded-sm bg-[#163A5F] shrink-0" />
                      <span className="truncate">{activeOrder?.customerName || 'Contractor Delivery Site'}</span>
                    </div>
                  </div>
                </div>

                {/* Total Performance Mini Bar Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">Depot Verification</span>
                      <span className="text-[11px] text-slate-400">Live status</span>
                    </div>
                    <div className="flex items-end gap-1 h-7">
                      {[45, 70, 55, 85, 60, 90, 75, 95, 80, 100].map((h, i) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-sm ${i >= 8 ? 'bg-orange-600' : 'bg-slate-200'}`}
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-xl font-extrabold text-slate-950 pl-2">{verifiedPct}%</div>
                </div>

                {/* Featured Contact Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#FDF3EF] text-orange-700 font-extrabold text-xs flex items-center justify-center shrink-0">
                      {(activeOrder?.customerName || vendors[0]?.contactPerson || 'B').charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {activeOrder?.customerName || vendors[0]?.contactPerson || 'Site Contractor'}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {activeOrder?.customerPhone || vendors[0]?.contact || 'Verified Contact'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setAdminTab('analytics')}
                      className="p-2 rounded-full bg-[#FAF9F7] border border-slate-200 text-slate-700 hover:border-orange-600"
                      title="Open Analytics"
                    >
                      <BarChart3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* CENTER: Visual Dispatch Banner */}
              <div className="lg:col-span-4 relative bg-white border border-slate-200 rounded-2xl overflow-hidden min-h-[240px] flex flex-col justify-between p-5">
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-20"
                  style={{ backgroundImage: "url('/materials-steel.jpg')" }}
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[10px] font-bold uppercase tracking-wider">
                    Chhattisgarh Supply Fleet
                  </span>
                  <Truck className="w-5 h-5 text-[#163A5F]" />
                </div>

                <div className="relative z-10 my-auto py-4 text-center space-y-1">
                  <div className="text-3xl sm:text-4xl font-extrabold text-slate-950">
                    {vendors.length} <span className="text-orange-600">Yards</span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    {kpis.totalOrders} Total Orders • {Number(kpis.totalUnitsSold || 0).toLocaleString('en-IN')} Units Dispatched
                  </p>
                </div>

                <div className="relative z-10 flex items-center justify-between gap-2 pt-3 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => setAdminTab('analytics')}
                    className="flex-1 py-2 rounded-xl bg-[#163A5F] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Analytics</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab('analytics')}
                    className="flex-1 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Excel .xlsx</span>
                  </button>
                </div>
              </div>

              {/* RIGHT: 3 Telemetry Cards (Fill Gauge, Margin Arc, Revenue Sparkline) */}
              <div className="lg:col-span-4 grid grid-cols-2 gap-3">
                {/* 1. Active Orders Fill Gauge */}
                <div className="bg-[#FDF3EF] border border-orange-200 rounded-2xl p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <Package className="w-4 h-4 text-orange-600" />
                    <span className="text-[10px] font-bold text-orange-700 uppercase">Orders</span>
                  </div>
                  <div className="my-2">
                    <div className="text-2xl font-extrabold text-slate-950">{kpis.totalOrders}</div>
                    <div className="text-[11px] font-semibold text-slate-600">
                      AOV {formatINR(kpis.averageOrderValue)}
                    </div>
                  </div>
                  <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-orange-200">
                    <div className="h-full bg-orange-600 rounded-full" style={{ width: `${Math.min(100, Math.max(18, kpis.totalOrders * 10))}%` }} />
                  </div>
                </div>

                {/* 2. Profit Margin Arc Gauge */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between items-center text-center">
                  <div className="w-full text-left">
                    <div className="text-xs font-bold text-slate-900">Net Margin %</div>
                    <div className="text-[10px] text-slate-400">After COGS &amp; GST</div>
                  </div>
                  <svg viewBox="0 0 120 70" className="w-28 h-16 mt-1">
                    <path
                      d="M 10 60 A 50 50 0 0 1 110 60"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 10 60 A 50 50 0 0 1 110 60"
                      fill="none"
                      stroke="#EA580C"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${arcDash} ${arcLen}`}
                    />
                    <text x="60" y="58" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#0F172A">
                      {marginPct}%
                    </text>
                  </svg>
                </div>

                {/* 3. Platform Revenue Sparkline */}
                <div className="col-span-2 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-600 block">Platform Revenue</span>
                      <span className="text-xl sm:text-2xl font-extrabold text-slate-950">
                        {formatINR(kpis.totalRevenue)}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                      Profit {formatINR(kpis.netProfit)}
                    </span>
                  </div>
                  <svg viewBox="0 0 220 58" className="w-full h-14 mt-2">
                    <polyline
                      fill="none"
                      stroke="#EA580C"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      points={sparkPoints}
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Horizontal Clickable Orders / Depots Strip */}
            {ordersLog.length > 0 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {ordersLog.slice(0, 8).map((ord, idx) => {
                  const isSel = idx === selectedOrderIdx;
                  return (
                    <button
                      key={ord.invoiceId + idx}
                      type="button"
                      onClick={() => setSelectedOrderIdx(idx)}
                      className={`min-w-[195px] p-3 rounded-2xl border text-left transition-all shrink-0 ${
                        isSel
                          ? 'bg-white border-orange-600 shadow-sm ring-1 ring-orange-600'
                          : 'bg-white/80 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-extrabold text-slate-950">
                        <span>{ord.invoiceId}</span>
                        <span className="text-orange-600">{formatINR(ord.grandTotal)}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {ord.customerName} • {ord.paymentMethod}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Bottom Split: Regional Distribution (4 cols) + Orders Table (8 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Regional Distribution */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-950">Regional Distribution</h3>
                    <p className="text-[11px] text-slate-500">Chhattisgarh Industrial Hubs</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FAF9F7] border border-slate-200 text-[10px] font-bold text-slate-700">
                    CG State
                  </span>
                </div>

                <div className="space-y-2.5">
                  {cityDistribution.map((hub) => (
                    <div key={hub.city} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between font-semibold">
                        <span className="text-slate-800">{hub.city}</span>
                        <span className="text-slate-600">{hub.count} depots</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#163A5F] rounded-full"
                          style={{ width: `${Math.max(8, Math.round((hub.count / maxCityCount) * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-500 block">Total Depots</span>
                    <span className="text-lg font-extrabold text-slate-950">{vendors.length}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Verified Rate</span>
                    <span className="text-lg font-extrabold text-orange-600">{verifiedPct}%</span>
                  </div>
                </div>
              </div>

              {/* Orders Table */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-slate-950">Orders</h3>
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF9F7] border border-slate-200 text-xs font-bold text-slate-700">
                      {ordersLog.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                    {['All', 'Pending', 'Confirmed', 'Delivered'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderStatusFilter(st)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap transition-colors ${
                          orderStatusFilter === st
                            ? 'bg-[#163A5F] text-white border-[#163A5F]'
                            : 'bg-[#FAF9F7] text-slate-600 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[600px]">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase">
                        <th className="py-2.5 px-3">Order ID</th>
                        <th className="py-2.5 px-3">Customer</th>
                        <th className="py-2.5 px-3">Supplier Depot</th>
                        <th className="py-2.5 px-3">Payment</th>
                        <th className="py-2.5 px-3 text-right">Amount</th>
                        <th className="py-2.5 px-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-400">
                            No orders matching filter.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.slice(0, 8).map((ord, idx) => (
                          <tr key={ord.invoiceId + idx} className="hover:bg-[#FAF9F7]">
                            <td className="py-3 px-3 font-extrabold text-slate-900">{ord.invoiceId}</td>
                            <td className="py-3 px-3 font-semibold text-slate-800">{ord.customerName}</td>
                            <td className="py-3 px-3 text-slate-600">{ord.supplierName}</td>
                            <td className="py-3 px-3 text-slate-600">{ord.paymentMethod}</td>
                            <td className="py-3 px-3 text-right font-bold text-slate-950">
                              {formatINR(ord.grandTotal)}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                  STATUS_STYLE[ord.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {ord.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminSecretView;
