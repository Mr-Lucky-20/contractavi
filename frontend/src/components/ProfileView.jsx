import React, { useState, useEffect } from 'react';
import {
  User,
  Building2,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  LogOut,
  ArrowRight,
  Truck,
  FileText,
  HardHat,
  LayoutDashboard,
  Edit3,
  ClipboardList,
  Store,
  Save,
  CheckCircle2,
  AlertCircle,
  Package,
  Gift,
  Copy,
  Check,
  QrCode,
  MessageCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { useGeo } from '../context/GeoContext';
import { useCart } from '../context/CartContext';
import api from '../services/api';
import SupplierDeskView from './SupplierDeskView';
import MarketplaceView from './MarketplaceView';
import BuildCoinIcon from './BuildCoinIcon';
import BillingReceiptModal from './BillingReceiptModal';

export const ProfileView = ({
  onNavigateOrders,
  onNavigateSupplierDesk,
  onNavigateMarketplace,
  marketplaceProps,
  onOpenUserLogin,
  onOpenSupplierLogin,
  onOpenShopQr,
  onOpenWebsiteQr,
  onLogoutDone,
}) => {
  const {
    owner,
    buyerUser,
    isSupplierAuthenticated,
    isUserAuthenticated,
    logoutSupplier,
    logoutUser,
    updateSupplierProfile,
    updateUserProfile,
    loading: authLoading,
  } = useAuth();
  const { lang } = useLang();
  const { locationName } = useGeo();
  const { getLocalOrdersCache } = useCart();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'edit' | 'referral' | 'supplier_desk' | 'marketplace' | 'orders'
  const [saveMessage, setSaveMessage] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [refCopied, setRefCopied] = useState(false);

  // Live stats for Supplier / Buyer
  const [supplierOrders, setSupplierOrders] = useState([]);
  const [supplierStats, setSupplierStats] = useState({ itemsCount: 0, ordersCount: 0, recentOrders: [] });
  const [buyerOrders, setBuyerOrders] = useState([]);
  const [walletData, setWalletData] = useState(null);
  const [rewardConfig, setRewardConfig] = useState({
    coinsPerBuyerReferral: 20,
    coinsPerSupplierReferral: 40,
    coinsPerRupee: 4,
    minRedeemCoins: 20,
  });
  const [exchangeInput, setExchangeInput] = useState('20');
  const [exchangeBusy, setExchangeBusy] = useState(false);
  const [exchangeMsg, setExchangeMsg] = useState(null);
  const [receiptOrder, setReceiptOrder] = useState(null);

  const isSupplier = isSupplierAuthenticated;

  // Form state for editing
  const [supplierForm, setSupplierForm] = useState({
    storeName: '',
    contactPerson: '',
    contact: '',
    physicalAddress: '',
    city: '',
    pincode: '',
    gstNumber: '',
    operationalRadiusKm: 35,
  });

  const [buyerForm, setBuyerForm] = useState({
    fullName: '',
    phone: '',
    role: 'Contractor',
    preferredCity: 'Bhilai',
  });

  // Sync form state whenever owner or buyerUser changes (including right after registration!)
  useEffect(() => {
    if (isSupplier && owner) {
      setSupplierForm({
        storeName: owner.storeName || '',
        contactPerson: owner.contactPerson || '',
        contact: owner.contact || '',
        physicalAddress: owner.physicalAddress || '',
        city: owner.city || '',
        pincode: owner.pincode || '',
        gstNumber: owner.gstNumber || '',
        operationalRadiusKm: owner.operationalRadiusKm || 35,
      });
    } else if (!isSupplier && buyerUser) {
      setBuyerForm({
        fullName: buyerUser.fullName || buyerUser.name || '',
        phone: buyerUser.phone || '',
        role: buyerUser.role || 'Contractor',
        preferredCity: buyerUser.preferredCity || buyerUser.city || 'Bhilai',
      });
    }
  }, [isSupplier, owner, buyerUser]);

  // Fetch live counts/activity for dashboard cards
  useEffect(() => {
    if (isSupplier) {
      Promise.all([
        api.get('/inventory/my-inventory').catch(() => null),
        api.get('/orders/supplier').catch(() => null),
      ]).then(([invRes, ordRes]) => {
        const itemsCount = invRes?.data?.items?.length || 0;
        const orders = ordRes?.data?.orders || [];
        setSupplierOrders(orders);
        setSupplierStats({
          itemsCount,
          ordersCount: orders.length,
          recentOrders: orders.slice(0, 3),
        });
      });
    } else if (isUserAuthenticated && buyerUser) {
      const params = {};
      if (buyerUser.id || buyerUser._id) params.buyerUserId = buyerUser.id || buyerUser._id;
      if (buyerUser.email) params.email = buyerUser.email;
      api
        .get('/orders/my-orders', { params })
        .then((res) => {
          if (res.data?.success) {
            setBuyerOrders(res.data.orders || []);
          }
        })
        .catch(() => {
          setBuyerOrders(getLocalOrdersCache());
        });
    }

    // Fetch live BP Coin wallet & admin-configured rates
    const activeToken = isSupplier
      ? localStorage.getItem('struct_auth_token')
      : localStorage.getItem('buildplus_user_token');
    if (activeToken) {
      api
        .get('/rewards/wallet', { headers: { Authorization: `Bearer ${activeToken}` } })
        .then((res) => {
          if (res.data?.success) {
            setWalletData(res.data.wallet);
            if (res.data.config) setRewardConfig(res.data.config);
          }
        })
        .catch(() => {});
    }
  }, [isSupplier, isUserAuthenticated, buyerUser]);

  const handleExchangeCoins = async (e) => {
    e.preventDefault();
    setExchangeMsg(null);
    const activeToken = isSupplier
      ? localStorage.getItem('struct_auth_token')
      : localStorage.getItem('buildplus_user_token');
    if (!activeToken) return;
    setExchangeBusy(true);
    try {
      const res = await api.post(
        '/rewards/exchange',
        { coins: Number(exchangeInput) || 0 },
        { headers: { Authorization: `Bearer ${activeToken}` } }
      );
      if (res.data?.success) {
        setWalletData(res.data.wallet);
        setExchangeMsg({ type: 'success', text: res.data.message });
      }
    } catch (err) {
      setExchangeMsg({
        type: 'error',
        text: err.response?.data?.message || 'Exchange failed.',
      });
    } finally {
      setExchangeBusy(false);
    }
  };

  // Not logged in state
  if (!isSupplierAuthenticated && !isUserAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-14 h-14 bg-[#FDF3EF] text-orange-600 border border-orange-200 flex items-center justify-center mx-auto">
          <User className="w-7 h-7" />
        </div>
        <h2 className="font-bold text-2xl text-slate-950">
          {lang === 'hi' ? 'अपना प्रोफाइल देखने के लिए लॉगिन करें' : 'Sign In to View Your Profile'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {lang === 'hi'
            ? 'खरीदार या सप्लायर के रूप में लॉगिन करके अपना नाम, पता, फोन नंबर और खाता विवरण देखें और अपडेट करें।'
            : 'Sign in as a Contractor / Buyer or Depot Supplier to view and update your personal profile, contact details, and address.'}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onOpenUserLogin}
            className="w-full sm:w-auto px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <HardHat className="w-4 h-4" />
            <span>{lang === 'hi' ? 'खरीदार लॉगिन' : 'Buyer Login'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSupplierLogin}
            className="w-full sm:w-auto px-5 py-2.5 border border-slate-300 hover:border-slate-900 text-slate-900 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <Building2 className="w-4 h-4" />
            <span>{lang === 'hi' ? 'सप्लायर लॉगिन' : 'Supplier Login'}</span>
          </button>
        </div>
      </div>
    );
  }

  // Display values (ensuring Supplier's own name `contactPerson` is ALWAYS shown prominently!)
  const personalName = isSupplier
    ? owner?.contactPerson || owner?.storeName || 'Supplier'
    : buyerUser?.fullName || buyerUser?.name || 'Contractor';
  const businessName = isSupplier ? owner?.storeName : buyerUser?.role || 'Contractor';
  const email = isSupplier ? owner?.email : buyerUser?.email;
  const phone = isSupplier ? owner?.contact : buyerUser?.phone;
  const city = isSupplier ? owner?.city : buyerUser?.preferredCity || buyerUser?.city || locationName;
  const address = isSupplier
    ? [owner?.physicalAddress, owner?.city, owner?.pincode ? `(${owner.pincode})` : ''].filter(Boolean).join(', ')
    : buyerUser?.preferredCity || locationName || 'Chhattisgarh';

  const handleSupplierOrderStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      if (res.data?.success) {
        setSupplierOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
        );
        setSupplierStats((prev) => ({
          ...prev,
          recentOrders: prev.recentOrders.map((o) =>
            o._id === orderId ? { ...o, status: newStatus } : o
          ),
        }));
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

  const handleLogout = () => {
    if (isSupplier) logoutSupplier();
    else logoutUser();
    if (onLogoutDone) onLogoutDone();
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);

    if (isSupplier) {
      const res = await updateSupplierProfile(supplierForm);
      if (res.success) {
        setSaveMessage(lang === 'hi' ? 'प्रोफाइल सफलतापूर्वक अपडेट हो गई!' : 'Supplier profile updated successfully!');
        setActiveTab('overview');
      } else {
        setSaveError(res.message || 'Could not update supplier profile.');
      }
    } else {
      const res = await updateUserProfile(buyerForm);
      if (res.success) {
        setSaveMessage(lang === 'hi' ? 'प्रोफाइल सफलतापूर्वक अपडेट हो गई!' : 'Your profile has been updated!');
        setActiveTab('overview');
      } else {
        setSaveError(res.message || 'Could not update profile.');
      }
    }
  };

  return (
    <div className="bg-[#FAF9F7] min-h-screen py-6 sm:py-8 px-3 sm:px-6">
      <div className="max-w-7xl mx-auto bg-white border border-slate-200 shadow-sm flex flex-col lg:flex-row min-h-[620px]">
        
        {/* LEFT SIDEBAR (Matching SaaS Dashboard Template with BUILDPLUS Colors) */}
        <aside className="lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col justify-between shrink-0">
          <div className="p-4 sm:p-5 space-y-5">
            {/* Account Pill */}
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 bg-orange-600 text-white flex items-center justify-center font-extrabold text-base uppercase shrink-0">
                {personalName.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm text-slate-950 truncate">{personalName}</div>
                <div className="text-[11px] font-semibold text-orange-600 truncate">
                  {businessName}
                </div>
              </div>
            </div>

            {/* Sidebar Navigation */}
            <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('overview');
                  setSaveError(null);
                }}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  activeTab === 'overview'
                    ? 'bg-[#FDF3EF] text-orange-700 border-l-2 border-orange-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>{lang === 'hi' ? 'प्रोफाइल ओवरव्यू' : 'Overview'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('edit');
                  setSaveMessage(null);
                  setSaveError(null);
                }}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  activeTab === 'edit'
                    ? 'bg-[#FDF3EF] text-orange-700 border-l-2 border-orange-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                <Edit3 className="w-4 h-4 shrink-0" />
                <span>{lang === 'hi' ? 'प्रोफाइल अपडेट करें' : 'Edit Profile'}</span>
              </button>

              {isSupplier ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('orders');
                      setSaveMessage(null);
                      setSaveError(null);
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                      activeTab === 'orders'
                        ? 'bg-[#FDF3EF] text-orange-700 border-l-2 border-orange-600'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <ClipboardList className="w-4 h-4 shrink-0" />
                      <span>{lang === 'hi' ? 'ऑर्डर अनुरोध' : 'Order Requests'}</span>
                    </span>
                    {supplierStats.ordersCount > 0 && (
                      <span className="px-1.5 py-0.5 bg-orange-600 text-white text-[10px] font-extrabold rounded">
                        {supplierStats.ordersCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('supplier_desk');
                      setSaveMessage(null);
                      setSaveError(null);
                    }}
                    className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                      activeTab === 'supplier_desk'
                        ? 'bg-[#FDF3EF] text-orange-700 border-l-2 border-orange-600'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                    }`}
                  >
                    <Building2 className="w-4 h-4 shrink-0" />
                    <span>{lang === 'hi' ? 'सप्लायर डेस्क' : 'Supplier Desk'}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onNavigateOrders}
                  className="flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-colors whitespace-nowrap"
                >
                  <ClipboardList className="w-4 h-4 shrink-0" />
                  <span>{lang === 'hi' ? 'ऑर्डर हिस्ट्री' : 'Order Requests'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveTab('referral');
                  setSaveMessage(null);
                  setSaveError(null);
                }}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  activeTab === 'referral'
                    ? 'bg-[#FDF3EF] text-orange-700 border-l-2 border-orange-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                <Gift className="w-4 h-4 shrink-0 text-orange-600" />
                <span>{lang === 'hi' ? 'रेफर और कमाएं' : 'Refer & Earn'}</span>
              </button>

              {isSupplier && onOpenShopQr && (
                <button
                  type="button"
                  onClick={onOpenShopQr}
                  className="flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-colors whitespace-nowrap"
                >
                  <QrCode className="w-4 h-4 shrink-0 text-orange-600" />
                  <span>{lang === 'hi' ? 'मेरी शॉप QR' : 'My Shop QR'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (marketplaceProps) {
                    setActiveTab('marketplace');
                    setSaveMessage(null);
                    setSaveError(null);
                  } else if (onNavigateMarketplace) {
                    onNavigateMarketplace();
                  }
                }}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  activeTab === 'marketplace'
                    ? 'bg-[#FDF3EF] text-orange-700 border-l-2 border-orange-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>{lang === 'hi' ? 'मार्केटप्लेस' : 'Marketplace'}</span>
              </button>
            </nav>
          </div>

          {/* Bottom Logout */}
          <div className="hidden lg:block p-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{lang === 'hi' ? 'लॉगआउट' : 'Log out'}</span>
            </button>
          </div>
        </aside>

        {/* MAIN DASHBOARD PANEL */}
        <main className="flex-1 bg-[#FAF9F7]/60 p-4 sm:p-7 space-y-6 min-w-0">
          {activeTab === 'supplier_desk' && isSupplier ? (
            <SupplierDeskView
              embedded
              onOpenAuthModal={onOpenSupplierLogin}
              onSwitchToMarketplace={() => setActiveTab('marketplace')}
              onOpenProfile={() => setActiveTab('overview')}
              onOpenShopQr={onOpenShopQr}
              onLogoutDone={onLogoutDone}
            />
          ) : activeTab === 'marketplace' && marketplaceProps ? (
            <MarketplaceView {...marketplaceProps} />
          ) : activeTab === 'orders' && isSupplier ? (
            <div className="bg-white border border-slate-200 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 bg-[#FAF9F7] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-950">
                    {lang === 'hi' ? 'ग्राहक ऑर्डर और कोटेशन अनुरोध' : 'Incoming Buyer Order Requests'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {lang === 'hi'
                      ? 'अपने डिपो के सभी ऑर्डर देखें और स्टेटस अपडेट करें।'
                      : 'Manage incoming contractor enquiries and update live order status.'}
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-xs font-bold">
                  {supplierOrders.length} {lang === 'hi' ? 'कुल ऑर्डर' : 'Total Orders'}
                </span>
              </div>

              {supplierOrders.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500 space-y-2">
                  <ClipboardList className="w-8 h-8 text-slate-300 mx-auto" />
                  <p>{lang === 'hi' ? 'अभी तक कोई ऑर्डर अनुरोध प्राप्त नहीं हुआ है।' : 'No incoming order requests yet.'}</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {supplierOrders.map((ord) => (
                    <div key={ord._id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F7]">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 bg-slate-900 text-white font-mono text-[11px] font-bold">
                            {ord.orderCode}
                          </span>
                          <span className="px-2 py-0.5 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[10px] font-bold uppercase">
                            {ord.status}
                          </span>
                          {ord.paymentMethod && (
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-semibold">
                              {ord.paymentMethod}
                            </span>
                          )}
                          <span className="text-[11px] text-slate-400">
                            {new Date(ord.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-slate-950">
                          {ord.contractorName} • <span className="text-orange-600">{ord.phone}</span>
                        </div>
                        <div className="text-xs text-slate-600">{ord.siteAddress}</div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {(ord.items || []).map((it, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-800">
                              {it.brand || it.materialType}: {it.quantity} {it.unit}
                            </span>
                          ))}
                        </div>
                        {ord.totalEstimatedAmount > 0 && (
                          <div className="text-xs font-extrabold text-slate-900 pt-0.5">
                            Est. Total: ₹{Number(ord.totalEstimatedAmount).toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => setReceiptOrder(ord)}
                          className="px-3 py-2 bg-[#163A5F] hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap"
                        >
                          Receipt / Bill
                        </button>
                        <a
                          href={`https://wa.me/91${String(ord.phone || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Hello ${ord.contractorName}, regarding your order ${ord.orderCode} at ${owner?.storeName}: `)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap"
                        >
                          WhatsApp
                        </a>
                        <select
                          value={ord.status}
                          onChange={(e) => handleSupplierOrderStatusChange(ord._id, e.target.value)}
                          className="px-3 py-2 bg-white border border-slate-300 text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-600"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Quoted">Quoted</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Dispatched">Dispatched</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
          {/* Top Greeting + Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                {isSupplier
                  ? lang === 'hi'
                    ? 'सप्लायर अकाउंट ओवरव्यू'
                    : 'Supplier Account Overview'
                  : lang === 'hi'
                  ? 'खरीदार अकाउंट ओवरव्यू'
                  : 'Buyer Account Overview'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight mt-0.5">
                {lang === 'hi' ? `नमस्ते, ${personalName}` : `Hello, ${personalName}`}
              </h1>
              {isSupplier && (
                <p className="text-xs sm:text-sm font-semibold text-orange-600 mt-0.5">
                  {owner?.storeName} • {email}
                </p>
              )}
              {!isSupplier && (
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {buyerUser?.role || 'Contractor'} • {email}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center">
              <button
                type="button"
                onClick={() => {
                  setActiveTab(activeTab === 'edit' ? 'overview' : 'edit');
                  setSaveMessage(null);
                  setSaveError(null);
                }}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>
                  {activeTab === 'edit'
                    ? lang === 'hi'
                      ? 'विवरण देखें'
                      : 'View Overview'
                    : lang === 'hi'
                    ? 'प्रोफाइल एडिट करें'
                    : 'Update Profile'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="lg:hidden px-3 py-2 border border-slate-300 bg-white text-slate-700 text-xs font-bold"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Success / Error Alerts */}
          {saveMessage && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{saveMessage}</span>
            </div>
          )}
          {saveError && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {/* Top 3 KPI Stat Cards (Matching Template Top Row) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 p-4 sm:p-5 flex items-start justify-between">
              <div>
                <span className="text-xs font-medium text-slate-500 block">
                  {isSupplier
                    ? lang === 'hi'
                      ? 'लिस्टेड सामग्री'
                      : 'Listed Materials'
                    : lang === 'hi'
                    ? 'कुल ऑर्डर अनुरोध'
                    : 'Total Order Requests'}
                </span>
                <div className="text-2xl font-extrabold text-slate-950 mt-1">
                  {isSupplier ? supplierStats.itemsCount : buyerOrders.length}
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 mt-1 block">
                  {isSupplier ? 'Live Yard Catalog' : 'Saved in MongoDB'}
                </span>
              </div>
              <div className="w-9 h-9 bg-[#FDF3EF] text-orange-600 flex items-center justify-center shrink-0">
                <Package className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-4 sm:p-5 flex items-start justify-between">
              <div>
                <span className="text-xs font-medium text-slate-500 block">
                  {isSupplier
                    ? lang === 'hi'
                      ? 'प्राप्त ऑर्डर'
                      : 'Incoming Orders'
                    : lang === 'hi'
                    ? 'पसंदीदा शहर'
                    : 'Preferred City'}
                </span>
                <div className="text-2xl font-extrabold text-slate-950 mt-1 truncate max-w-[160px]">
                  {isSupplier ? supplierStats.ordersCount : city}
                </div>
                <span className="text-[11px] font-semibold text-slate-500 mt-1 block">
                  {isSupplier ? 'Buyer Requests' : 'Active Delivery Zone'}
                </span>
              </div>
              <div className="w-9 h-9 bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <ClipboardList className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-4 sm:p-5 flex items-start justify-between">
              <div>
                <span className="text-xs font-medium text-slate-500 block">
                  {isSupplier
                    ? lang === 'hi'
                      ? 'डिलीवरी दायरा'
                      : 'Delivery Radius'
                    : lang === 'hi'
                    ? 'खाता प्रकार'
                    : 'Account Role'}
                </span>
                <div className="text-2xl font-extrabold text-slate-950 mt-1">
                  {isSupplier ? `${owner?.operationalRadiusKm || 35} km` : buyerUser?.role || 'Contractor'}
                </div>
                <span className="text-[11px] font-semibold text-orange-600 mt-1 block">
                  {isSupplier ? owner?.city || 'Chhattisgarh' : 'Verified Buyer'}
                </span>
              </div>
              <div className="w-9 h-9 bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* Left / Primary Card: View Details OR Edit Form */}
            <div className="lg:col-span-8 bg-white border border-slate-200">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-bold text-sm uppercase tracking-wider text-slate-900">
                  {activeTab === 'edit'
                    ? lang === 'hi'
                      ? 'प्रोफाइल विवरण अपडेट करें'
                      : 'Edit Profile Information'
                    : activeTab === 'referral'
                    ? lang === 'hi'
                      ? 'रेफर करें और इनाम कमाएं'
                      : 'Refer & Earn Rewards'
                    : lang === 'hi'
                    ? 'व्यक्तिगत एवं खाता विवरण'
                    : 'Personal & Account Details'}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{isSupplier ? 'Verified Supplier' : 'Active Buyer'}</span>
                </span>
              </div>

              {activeTab === 'referral' ? (
                (() => {
                  const rawPrefix = (personalName || 'USER').replace(/[^a-zA-Z]/g, '').slice(0, 4).toUpperCase() || 'USER';
                  const rawId = String((isSupplier ? owner?.id || owner?._id : buyerUser?.id || buyerUser?._id) || '2026').slice(-4).toUpperCase();
                  const referralCode = walletData?.referralCode || `BP-${rawPrefix}${rawId}`;
                  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://buildplus.shop';
                  const referralLink = `${origin}/?ref=${referralCode}`;
                  const coinsPerRupee = rewardConfig?.coinsPerRupee || 4;
                  const coinBalance = walletData?.coinBalance ?? 0;
                  const previewRupees = (Math.max(0, Number(exchangeInput) || 0) / coinsPerRupee).toFixed(2);

                  return (
                    <div className="p-5 sm:p-6 space-y-5 text-xs">
                      {/* BP Coin Hero Banner */}
                      <div className="p-4 bg-[#FDF3EF] border border-orange-200 flex flex-col sm:flex-row sm:items-center gap-4">
                        <BuildCoinIcon size={52} />
                        <div className="space-y-1 flex-1">
                          <div className="font-extrabold text-sm text-slate-950">
                            {lang === 'hi'
                              ? `हर रेफरल पर ${rewardConfig.coinsPerBuyerReferral}–${rewardConfig.coinsPerSupplierReferral} BP कॉइन कमाएं!`
                              : `Earn ${rewardConfig.coinsPerBuyerReferral}–${rewardConfig.coinsPerSupplierReferral} BP Coins per Referral!`}
                          </div>
                          <p className="text-slate-700 leading-relaxed">
                            {lang === 'hi'
                              ? `लाइव एक्सचेंज रेट: ${coinsPerRupee} BP कॉइन = ₹1 (बायर रेफर: ${rewardConfig.coinsPerBuyerReferral} कॉइन, सप्लायर रेफर: ${rewardConfig.coinsPerSupplierReferral} कॉइन)।`
                              : `Live exchange rate: ${coinsPerRupee} BP Coins = ₹1 (Buyer invite: ${rewardConfig.coinsPerBuyerReferral} coins, Supplier invite: ${rewardConfig.coinsPerSupplierReferral} coins).`}
                          </p>
                        </div>
                      </div>

                      {/* Wallet Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <div className="p-4 bg-[#FAF9F7] border border-slate-200 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                            {lang === 'hi' ? 'उपलब्ध BP कॉइन' : 'BP Coin Balance'}
                          </span>
                          <div className="flex items-center gap-2 font-extrabold text-2xl text-slate-950">
                            <BuildCoinIcon size={24} />
                            <span>{coinBalance}</span>
                          </div>
                          <span className="text-[11px] text-slate-500 block">
                            ≈ ₹{(coinBalance / coinsPerRupee).toFixed(2)} value
                          </span>
                        </div>

                        <div className="p-4 bg-[#FAF9F7] border border-slate-200 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                            {lang === 'hi' ? 'वॉलेट बैलेंस (₹)' : 'Exchanged Wallet (₹)'}
                          </span>
                          <div className="font-extrabold text-2xl text-emerald-700">
                            ₹{(walletData?.rewardWalletBalance ?? 0).toFixed(2)}
                          </div>
                          <span className="text-[11px] text-slate-500 block">
                            {walletData?.referralCount ?? 0} {lang === 'hi' ? 'सफल रेफरल' : 'referrals joined'}
                          </span>
                        </div>

                        <div className="p-4 bg-[#FAF9F7] border border-slate-200 space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                            {lang === 'hi' ? 'रेफरल कोड' : 'Referral Code'}
                          </span>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-extrabold text-sm text-slate-950 truncate">
                              {referralCode}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(referralCode);
                                setRefCopied(true);
                                setTimeout(() => setRefCopied(false), 2000);
                              }}
                              className="px-2 py-1 bg-slate-900 text-white text-[10px] font-bold inline-flex items-center gap-1 shrink-0"
                            >
                              {refCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              <span>{refCopied ? 'OK' : 'Copy'}</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Coin Exchange System */}
                      <form
                        onSubmit={handleExchangeCoins}
                        className="p-4 bg-white border border-slate-200 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                            <BuildCoinIcon size={18} />
                            <span>{lang === 'hi' ? 'BP कॉइन को ₹ में बदलें' : 'Exchange BP Coins to ₹ Wallet'}</span>
                          </span>
                          <span className="px-2 py-0.5 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[10px] font-bold">
                            {coinsPerRupee} Coins = ₹1 • Min {rewardConfig.minRedeemCoins}
                          </span>
                        </div>

                        {exchangeMsg && (
                          <div
                            className={`p-2.5 border text-xs font-semibold ${
                              exchangeMsg.type === 'success'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                          >
                            {exchangeMsg.text}
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                          <input
                            type="number"
                            min={rewardConfig.minRedeemCoins}
                            step="1"
                            value={exchangeInput}
                            onChange={(e) => setExchangeInput(e.target.value)}
                            className="flex-1 px-3 py-2 bg-[#FAF9F7] border border-slate-300 text-xs font-bold text-slate-950 focus:outline-none focus:border-orange-600"
                            placeholder="Coins to exchange"
                          />
                          <div className="px-3 py-2 bg-[#FAF9F7] border border-slate-200 text-xs font-bold text-emerald-700 text-center">
                            = ₹{previewRupees}
                          </div>
                          <button
                            type="submit"
                            disabled={exchangeBusy}
                            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold uppercase tracking-wider disabled:opacity-60"
                          >
                            {exchangeBusy
                              ? '...'
                              : lang === 'hi'
                              ? 'एक्सचेंज करें'
                              : 'Exchange Now'}
                          </button>
                        </div>
                      </form>

                      <div className="space-y-2">
                        <label className="block font-bold text-slate-700">
                          {lang === 'hi' ? 'आपका रेफरल लिंक' : 'Shareable Referral Link'}
                        </label>
                        <div className="flex items-center gap-2 p-2.5 bg-[#FAF9F7] border border-slate-300">
                          <span className="flex-1 font-mono text-slate-800 truncate select-all">
                            {referralLink}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(referralLink);
                              setRefCopied(true);
                              setTimeout(() => setRefCopied(false), 2000);
                            }}
                            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold shrink-0"
                          >
                            {lang === 'hi' ? 'लिंक कॉपी' : 'Copy Link'}
                          </button>
                        </div>

                      {/* Coin Transaction History */}
                      {(walletData?.transactions || []).length > 0 && (
                        <div className="pt-2 space-y-2">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            {lang === 'hi' ? 'हाल के कॉइन लेन-देन' : 'Recent Coin Activity'}
                          </div>
                          <div className="divide-y divide-slate-100 border border-slate-200 bg-white">
                            {walletData.transactions.slice(0, 6).map((tx, i) => (
                              <div key={i} className="px-3 py-2 flex items-center justify-between text-[11px]">
                                <span className="text-slate-700 truncate pr-2">{tx.note}</span>
                                <span
                                  className={`font-extrabold shrink-0 ${
                                    tx.type === 'earn' ? 'text-emerald-700' : 'text-orange-600'
                                  }`}
                                >
                                  {tx.type === 'earn' ? `+${tx.coins} Coins` : `-${tx.coins} → ₹${tx.rupees}`}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(`Join BUILDPLUS for direct yard rates on Steel, Cement, Sand & Bricks! Use my referral code ${referralCode}: ${referralLink}`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>{lang === 'hi' ? 'WhatsApp पर रेफर करें' : 'Share on WhatsApp'}</span>
                        </a>

                        {onOpenWebsiteQr && (
                          <button
                            type="button"
                            onClick={() => onOpenWebsiteQr(referralLink, `Invite via ${referralCode}`)}
                            className="px-4 py-2.5 border border-slate-300 hover:border-slate-900 bg-white text-slate-900 font-bold inline-flex items-center gap-1.5"
                          >
                            <QrCode className="w-4 h-4 text-orange-600" />
                            <span>{lang === 'hi' ? 'रेफरल QR कोड दिखाएं' : 'Show Referral QR'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()
              ) : activeTab === 'edit' ? (
                <form onSubmit={handleSaveProfile} className="p-5 sm:p-6 space-y-4 text-xs">
                  {isSupplier ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {lang === 'hi' ? 'अपना पूरा नाम (मालिक)' : 'Your Name (Owner / Contact Person)'} *
                          </label>
                          <input
                            type="text"
                            required
                            value={supplierForm.contactPerson}
                            onChange={(e) => setSupplierForm({ ...supplierForm, contactPerson: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {lang === 'hi' ? 'डिपो / दुकान का नाम' : 'Depot / Store Name'} *
                          </label>
                          <input
                            type="text"
                            required
                            value={supplierForm.storeName}
                            onChange={(e) => setSupplierForm({ ...supplierForm, storeName: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {lang === 'hi' ? 'मोबाइल नंबर' : 'Phone Number'} *
                          </label>
                          <input
                            type="tel"
                            required
                            value={supplierForm.contact}
                            onChange={(e) => setSupplierForm({ ...supplierForm, contact: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            GSTIN
                          </label>
                          <input
                            type="text"
                            value={supplierForm.gstNumber}
                            onChange={(e) => setSupplierForm({ ...supplierForm, gstNumber: e.target.value })}
                            placeholder="Optional"
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          {lang === 'hi' ? 'पूरा पता' : 'Physical Address'} *
                        </label>
                        <input
                          type="text"
                          required
                          value={supplierForm.physicalAddress}
                          onChange={(e) => setSupplierForm({ ...supplierForm, physicalAddress: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {lang === 'hi' ? 'शहर' : 'City'} *
                          </label>
                          <input
                            type="text"
                            required
                            value={supplierForm.city}
                            onChange={(e) => setSupplierForm({ ...supplierForm, city: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {lang === 'hi' ? 'पिनकोड' : 'Pincode'} *
                          </label>
                          <input
                            type="text"
                            required
                            value={supplierForm.pincode}
                            onChange={(e) => setSupplierForm({ ...supplierForm, pincode: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {lang === 'hi' ? 'डिलीवरी दायरा (km)' : 'Radius (km)'}
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="500"
                            value={supplierForm.operationalRadiusKm}
                            onChange={(e) =>
                              setSupplierForm({ ...supplierForm, operationalRadiusKm: Number(e.target.value) })
                            }
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {lang === 'hi' ? 'पूरा नाम' : 'Full Name'} *
                          </label>
                          <input
                            type="text"
                            required
                            value={buyerForm.fullName}
                            onChange={(e) => setBuyerForm({ ...buyerForm, fullName: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {lang === 'hi' ? 'मोबाइल नंबर' : 'Phone Number'}
                          </label>
                          <input
                            type="tel"
                            value={buyerForm.phone}
                            onChange={(e) => setBuyerForm({ ...buyerForm, phone: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {lang === 'hi' ? 'भूमिका' : 'Account Role'}
                          </label>
                          <select
                            value={buyerForm.role}
                            onChange={(e) => setBuyerForm({ ...buyerForm, role: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          >
                            <option value="Contractor">Contractor</option>
                            <option value="Builder">Builder / Developer</option>
                            <option value="Architect">Architect / Civil Engineer</option>
                            <option value="Individual Home Builder">Individual Home Builder</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {lang === 'hi' ? 'शहर / क्षेत्र' : 'Preferred City'}
                          </label>
                          <input
                            type="text"
                            value={buyerForm.preferredCity}
                            onChange={(e) => setBuyerForm({ ...buyerForm, preferredCity: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setActiveTab('overview')}
                      className="px-4 py-2.5 border border-slate-300 text-slate-700 font-bold hover:bg-slate-50"
                    >
                      {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold uppercase tracking-wider inline-flex items-center gap-1.5 disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>
                        {authLoading
                          ? lang === 'hi'
                            ? 'सेव हो रहा है...'
                            : 'Saving...'
                          : lang === 'hi'
                          ? 'बदलाव सेव करें'
                          : 'Save Changes'}
                      </span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="flex items-start gap-3">
                      <User className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                          {isSupplier
                            ? lang === 'hi'
                              ? 'सप्लायर का नाम'
                              : 'Supplier Name (Owner)'
                            : lang === 'hi'
                            ? 'पूरा नाम'
                            : 'Full Name'}
                        </span>
                        <span className="text-sm font-bold text-slate-950">{personalName}</span>
                      </div>
                    </div>

                    {isSupplier && (
                      <div className="flex items-start gap-3">
                        <Building2 className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                            {lang === 'hi' ? 'डिपो / स्टोर का नाम' : 'Depot / Store Name'}
                          </span>
                          <span className="text-sm font-bold text-slate-950">{owner?.storeName || '—'}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-3">
                      <Phone className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                          {lang === 'hi' ? 'मोबाइल नंबर' : 'Phone Number'}
                        </span>
                        <span className="text-sm font-bold text-slate-950">{phone || '—'}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Mail className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                          {lang === 'hi' ? 'ईमेल पता' : 'Email Address'}
                        </span>
                        <span className="text-sm font-bold text-slate-950 break-all">{email || '—'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                          {lang === 'hi' ? 'पता एवं शहर' : 'Address & City'}
                        </span>
                        <span className="text-sm font-bold text-slate-950">{address || city || '—'}</span>
                      </div>
                    </div>

                    {isSupplier ? (
                      <>
                        <div className="flex items-start gap-3">
                          <FileText className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                          <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                              GSTIN
                            </span>
                            <span className="text-sm font-bold text-slate-950">
                              {owner?.gstNumber || 'Not Provided'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <Truck className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                          <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                              {lang === 'hi' ? 'डिलीवरी दायरा' : 'Operational Delivery Radius'}
                            </span>
                            <span className="text-sm font-bold text-slate-950">
                              {owner?.operationalRadiusKm || 35} km
                            </span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-start gap-3">
                        <HardHat className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                            {lang === 'hi' ? 'खाता भूमिका' : 'Account Role'}
                          </span>
                          <span className="text-sm font-bold text-slate-950">
                            {buyerUser?.role || 'Contractor'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Recent Activity + Deep Navy Highlight Card (matching template) */}
            <div className="lg:col-span-4 space-y-5">
              {/* Recent Orders / Requests Card */}
              <div className="bg-white border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900">
                    {isSupplier
                      ? lang === 'hi'
                        ? 'हाल के ग्राहक ऑर्डर'
                        : 'Recent Incoming Orders'
                      : lang === 'hi'
                      ? 'हाल के ऑर्डर अनुरोध'
                      : 'Recent Order Requests'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => (isSupplier ? setActiveTab('orders') : onNavigateOrders())}
                    className="text-[11px] font-bold text-orange-600 hover:underline"
                  >
                    {lang === 'hi' ? 'सभी देखें' : 'See All'}
                  </button>
                </div>

                {(isSupplier ? supplierStats.recentOrders : buyerOrders.slice(0, 3)).length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">
                    {lang === 'hi' ? 'अभी कोई हालिया गतिविधि नहीं है।' : 'No recent orders yet.'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {(isSupplier ? supplierStats.recentOrders : buyerOrders.slice(0, 3)).map((ord) => (
                      <div key={ord._id || ord.orderCode} className="p-2.5 bg-[#FAF9F7] border border-slate-200 text-xs">
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span>{ord.orderCode}</span>
                          <span className="text-[10px] px-2 py-0.5 bg-white border border-slate-300">
                            {ord.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5 truncate">
                          {isSupplier ? `${ord.contractorName} • ${ord.phone}` : ord.storeName}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Deep Navy Action Card (matches bottom-right dark card in template using BUILDPLUS Navy + Orange) */}
              <div className="bg-[#163A5F] text-white p-6 space-y-4">
                <span className="inline-block px-2.5 py-0.5 bg-orange-600 text-white text-[10px] font-bold uppercase tracking-wider">
                  BUILDPLUS EXCHANGE
                </span>
                <h3 className="font-bold text-lg leading-snug">
                  {isSupplier
                    ? lang === 'hi'
                      ? 'अपने दैनिक यार्ड भाव लाइव अपडेट करें'
                      : 'Keep your daily yard rates & stock up to date'
                    : lang === 'hi'
                    ? 'सीधे डिपो से सर्वोत्तम निर्माण सामग्री मंगाएं'
                    : 'Procure direct yard rates for your next site'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    if (isSupplier) {
                      setActiveTab('supplier_desk');
                    } else if (marketplaceProps) {
                      setActiveTab('marketplace');
                    } else if (onNavigateMarketplace) {
                      onNavigateMarketplace();
                    }
                  }}
                  className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-950 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                >
                  <span>
                    {isSupplier
                      ? lang === 'hi'
                        ? 'सप्लायर डेस्क खोलें'
                        : 'Open Supplier Desk'
                      : lang === 'hi'
                      ? 'मार्केटप्लेस देखें'
                      : 'Browse Marketplace'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-orange-600" />
                </button>
              </div>
            </div>

          </div>
            </>
          )}
        </main>
      </div>

      <BillingReceiptModal
        isOpen={!!receiptOrder}
        onClose={() => setReceiptOrder(null)}
        order={receiptOrder}
        shopInfo={isSupplier ? owner : null}
      />
    </div>
  );
};

export default ProfileView;
