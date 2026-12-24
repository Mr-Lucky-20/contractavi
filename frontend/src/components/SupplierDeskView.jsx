import React, { useState, useEffect } from 'react';
import {
  Building2,
  MapPin,
  Phone,
  ShieldCheck,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Zap,
  User,
  Store,
  LogOut,
  QrCode,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import api from '../services/api';
import SalesAnalyticsDashboard from './SalesAnalyticsDashboard';

const STANDARD_CATEGORIES = [
  { id: 'Cement', label: 'Cement', defaultUnit: 'Bag (50kg)', defaultMin: 50 },
  { id: 'Steel/Saria', label: 'Steel / TMT', defaultUnit: 'Metric Ton', defaultMin: 1 },
  { id: 'Bricks', label: 'Bricks / AAC Blocks', defaultUnit: 'Per Piece', defaultMin: 1000 },
  { id: 'Sand', label: 'Sand (M-Sand / River)', defaultUnit: 'Cubic Foot (cu.ft)', defaultMin: 200 },
  { id: 'Aggregate', label: 'Aggregate (Gitti)', defaultUnit: 'Cubic Foot (cu.ft)', defaultMin: 200 },
];

export const SupplierDeskView = ({
  embedded = false,
  onOpenAuthModal,
  onSwitchToMarketplace,
  onOpenProfile,
  onOpenShopQr,
  onLogoutDone,
}) => {
  const { owner, isAuthenticated, logoutSupplier } = useAuth();
  const { t, lang } = useLang();

  const [inventory, setInventory] = useState([]);
  const [supplierOrders, setSupplierOrders] = useState([]);
  const [activeTab, setActiveTab] = useState(() =>
    typeof window !== 'undefined' && window.location.pathname.includes('/supplier/analytics')
      ? 'analytics'
      : 'desk'
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  // Add Item Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addingItem, setAddingItem] = useState(false);
  const [newItem, setNewItem] = useState({
    materialCategory: 'Cement',
    brand: '',
    spec: '',
    unitPrice: '',
    unit: 'Bag (50kg)',
    stockStatus: 'In Stock',
    minOrderQty: 50,
  });

  const fetchInventory = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await api.get('/inventory/my-inventory');
      if (res.data.success) {
        setInventory(res.data.items);
        const timestamps = res.data.items.map((i) => new Date(i.lastUpdatedTimestamp).getTime());
        if (timestamps.length > 0) {
          setLastSyncTime(new Date(Math.max(...timestamps)));
        }
      }
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSupplierOrders = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/orders/supplier');
      if (res.data?.success) {
        setSupplierOrders(res.data.orders || []);
      }
    } catch (err) {
      console.error('Failed to load supplier orders:', err);
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      if (res.data?.success) {
        setSupplierOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
        );
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchInventory();
      fetchSupplierOrders();
    }
  }, [isAuthenticated]);

  const handlePriceChange = (id, newPrice) => {
    setInventory((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, unitPrice: parseFloat(newPrice) || 0 } : item
      )
    );
  };

  const handleStockChange = (id, newStatus) => {
    setInventory((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, stockStatus: newStatus } : item
      )
    );
  };

  const handleFlashToggle = (id, active) => {
    setInventory((prev) =>
      prev.map((item) =>
        item._id === id
          ? {
              ...item,
              flashDeal: {
                ...item.flashDeal,
                active,
                discountPercent: active ? item.flashDeal?.discountPercent || 5 : 0,
              },
            }
          : item
      )
    );
  };

  const handleFlashDiscountChange = (id, discount) => {
    setInventory((prev) =>
      prev.map((item) =>
        item._id === id
          ? {
              ...item,
              flashDeal: {
                ...item.flashDeal,
                discountPercent: Math.min(80, Math.max(0, parseInt(discount, 10) || 0)),
              },
            }
          : item
      )
    );
  };

  const handleBulkSync = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const payload = {
        items: inventory.map((item) => ({
          id: item._id,
          unitPrice: item.unitPrice,
          stockStatus: item.stockStatus,
          flashDealActive: item.flashDeal?.active || false,
          discountPercent: item.flashDeal?.discountPercent || 0,
          bannerText: item.flashDeal?.bannerText || '',
        })),
      };

      const res = await api.post('/inventory/bulk-update', payload);
      if (res.data.success) {
        const now = new Date();
        setLastSyncTime(now);
        setStatusMessage({
          type: 'success',
          text: `Daily spot rates synchronized at ${now.toLocaleTimeString()}. All buyer listings updated.`,
        });
        fetchInventory();
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to sync rates.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    setAddingItem(true);
    try {
      const payload = {
        materialType: newItem.materialCategory,
        brand: newItem.brand,
        spec: newItem.spec,
        unitPrice: parseFloat(newItem.unitPrice) || 0,
        unit: newItem.unit,
        stockStatus: newItem.stockStatus,
        minOrderQty: parseInt(newItem.minOrderQty, 10) || 1,
      };

      const res = await api.post('/inventory/add-item', payload);
      if (res.data.success) {
        setIsAddOpen(false);
        setNewItem({
          materialCategory: 'Cement',
          brand: '',
          spec: '',
          unitPrice: '',
          unit: 'Bag (50kg)',
          stockStatus: 'In Stock',
          minOrderQty: 50,
        });
        fetchInventory();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingItem(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this material listing?')) return;
    try {
      await api.delete(`/inventory/item/${itemId}`);
      fetchInventory();
    } catch (err) {
      console.error(err);
    }
  };

  // If not logged in:
  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 border border-orange-200 flex items-center justify-center mx-auto shadow-sm">
          <Building2 className="w-7 h-7" />
        </div>
        <h2 className="font-headline font-bold text-2xl text-slate-900">
          Supplier Yard Management Desk
        </h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          Sign in to your registered supplier account to overwrite daily spot rates for cement, steel, sand, and aggregate, and receive contractor RFQs.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="px-6 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs inline-flex items-center gap-2 shadow-xs transition-colors"
          >
            <span>Sign In to Supplier Desk</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    );
  }

  // If logged in: Standalone Supplier Portal Page (or embedded inside ProfileView)
  return (
    <div className={embedded ? 'text-slate-900' : 'min-h-screen bg-[#FAF9F7] text-slate-900'}>
      {/* Standalone Supplier Header */}
      {!embedded && (
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img src="/buildplus-logo.jpg" alt="BUILDPLUS" className="h-8 w-auto object-contain" />
            <div>
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-950 uppercase">
                BUILD<span className="text-orange-600">PLUS</span>
              </span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[10px] font-bold uppercase tracking-wider">
                {lang === 'hi' ? 'सप्लायर पोर्टल' : 'Supplier Portal'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenShopQr && (
              <button
                type="button"
                onClick={onOpenShopQr}
                className="px-3 py-2 border border-orange-200 bg-[#FDF3EF] hover:bg-orange-600 hover:text-white text-orange-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                title="Generate Shop QR Code"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'hi' ? 'शॉप QR' : 'Shop QR'}</span>
              </button>
            )}
            {onOpenProfile && (
              <button
                type="button"
                onClick={onOpenProfile}
                className="px-3 py-2 border border-slate-300 hover:border-orange-600 bg-white text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <User className="w-3.5 h-3.5 text-orange-600" />
                <span>{lang === 'hi' ? 'प्रोफाइल' : 'Profile'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onSwitchToMarketplace}
              className="px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Store className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'मार्केटप्लेस' : 'Marketplace'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                logoutSupplier();
                if (onLogoutDone) onLogoutDone();
              }}
              className="p-2 border border-slate-300 text-slate-600 hover:text-rose-600 hover:border-rose-300 transition-colors bg-white"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>
      )}

      <div className={embedded ? 'space-y-6' : 'max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6'}>
      
      {/* Supplier Profile Banner: Industrial Yard Manager Banner with Background Image */}
      <div className="relative rounded-2xl overflow-hidden p-6 sm:p-7 border border-slate-300 shadow-sm bg-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-85"
          style={{ backgroundImage: "url('/materials-steel.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/50 backdrop-blur-[0.5px]" />

        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold">
              {t('sup.verified')}
            </span>
            {owner?.gstNumber && (
              <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-300 text-slate-700 text-xs font-medium">
                GSTIN: {owner.gstNumber}
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-md bg-orange-100 text-orange-800 border border-orange-200 text-xs font-semibold">
              {t('sup.radius')}: {owner?.operationalRadiusKm || 35} km
            </span>
          </div>

          <h1 className="font-extrabold text-2xl sm:text-3xl text-slate-950">
            {owner?.storeName}
          </h1>

          <address className="not-italic flex flex-wrap items-center gap-3 text-xs text-slate-700 pt-0.5 font-medium">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-orange-400" />
              {owner?.physicalAddress}, {owner?.city} ({owner?.pincode})
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-orange-400" />
              {owner?.contact} ({owner?.contactPerson})
            </span>
          </address>
        </div>

        <div className="relative z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>{t('sup.addItem')}</span>
          </button>

          <button
            type="button"
            onClick={onSwitchToMarketplace}
            className="px-3.5 py-2.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors shadow-xs"
          >
            {lang === 'hi' ? 'लाइव लिस्टिंग देखें' : 'View Live Listing'}
          </button>
        </div>
      </div>

      {/* Supplier Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('desk')}
          className={`px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
            activeTab === 'desk'
              ? 'bg-[#163A5F] text-white border-[#163A5F]'
              : 'bg-white text-slate-700 border-slate-300 hover:border-orange-600'
          }`}
        >
          <span>{lang === 'hi' ? 'इन्वेंटरी और ऑर्डर' : 'Inventory & Orders'}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
            activeTab === 'analytics'
              ? 'bg-orange-600 text-white border-orange-600'
              : 'bg-white text-slate-700 border-slate-300 hover:border-orange-600'
          }`}
        >
          <span>{lang === 'hi' ? 'सेल्स एनालिटिक्स और एक्सेल (.xlsx)' : 'Sales Analytics & Excel (.xlsx)'}</span>
        </button>
      </div>

      {activeTab === 'analytics' ? (
        <SalesAnalyticsDashboard scope="supplier" />
      ) : (
        <>
      {/* Sync Status Banner */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-lg text-xs font-medium flex items-center gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Daily Price Update Ledger */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-subtle">
        
        {/* Table Top Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-headline font-bold text-base text-slate-900">
              Daily Spot Price & Inventory Overwrite Engine
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              Update unit spot prices and stock status. Changes reflect live on the public directory.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {lastSyncTime && (
              <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Synced: {lastSyncTime.toLocaleTimeString()}
              </span>
            )}

            <button
              type="button"
              onClick={handleBulkSync}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-amber-600 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving Rates...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Synchronize All Daily Rates</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Inventory Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500">
              <tr>
                <th scope="col" className="py-2.5 px-4">Material</th>
                <th scope="col" className="py-2.5 px-4">Brand & Spec</th>
                <th scope="col" className="py-2.5 px-4">Today's Spot Rate</th>
                <th scope="col" className="py-2.5 px-4">Stock Status</th>
                <th scope="col" className="py-2.5 px-4">Flash Deal</th>
                <th scope="col" className="py-2.5 px-4 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inventory.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                  
                  {/* Category */}
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {item.materialType}
                  </td>

                  {/* Brand & Spec */}
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-800">{item.brand}</div>
                    <div className="text-[10px] text-slate-400">{item.spec}</div>
                  </td>

                  {/* Unit Price Input */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={item.unitPrice}
                        onChange={(e) => handlePriceChange(item._id, e.target.value)}
                        className="w-24 px-2 py-1 bg-white border border-slate-200 rounded font-bold text-slate-900 focus:outline-none focus:border-slate-900"
                      />
                      <span className="text-[10px] text-slate-400">/{item.unit}</span>
                    </div>
                  </td>

                  {/* Stock Status Selector */}
                  <td className="py-3 px-4">
                    <select
                      value={item.stockStatus}
                      onChange={(e) => handleStockChange(item._id, e.target.value)}
                      className="px-2 py-1 bg-white border border-slate-200 rounded text-xs font-semibold focus:outline-none"
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Limited Stock">Limited Stock</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                  </td>

                  {/* Flash Deal */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1 text-[11px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.flashDeal?.active || false}
                          onChange={(e) => handleFlashToggle(item._id, e.target.checked)}
                          className="rounded text-amber-600 focus:ring-0"
                        />
                        <span>Deal</span>
                      </label>

                      {item.flashDeal?.active && (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="1"
                            max="50"
                            value={item.flashDeal?.discountPercent || 5}
                            onChange={(e) => handleFlashDiscountChange(item._id, e.target.value)}
                            className="w-14 px-1.5 py-0.5 bg-white border border-slate-200 rounded text-xs text-center font-bold text-amber-700"
                          />
                          <span className="text-[10px] text-slate-400">%</span>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Delete Item */}
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item._id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete material"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Material Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-xl border border-slate-200 p-5 max-w-md w-full shadow-panel space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-headline font-bold text-base text-slate-900">
                Add Material to Yard
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                  Material Category *
                </label>
                <select
                  value={newItem.materialCategory}
                  onChange={(e) => {
                    const found = STANDARD_CATEGORIES.find((c) => c.id === e.target.value);
                    setNewItem({
                      ...newItem,
                      materialCategory: e.target.value,
                      unit: found ? found.defaultUnit : newItem.unit,
                      minOrderQty: found ? found.defaultMin : 1,
                    });
                  }}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-xs"
                >
                  {STANDARD_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                  Brand Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. UltraTech / Tata Tiscon / Jindal Panther"
                  value={newItem.brand}
                  onChange={(e) => setNewItem({ ...newItem, brand: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                  Grade / Technical Spec *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PPC 53G / Fe-550D / 20mm Blue Granite"
                  value={newItem.spec}
                  onChange={(e) => setNewItem({ ...newItem, spec: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                    Spot Rate (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    placeholder="Rate"
                    value={newItem.unitPrice}
                    onChange={(e) => setNewItem({ ...newItem, unitPrice: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    value={newItem.unit}
                    onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingItem}
                  className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded font-bold"
                >
                  {addingItem ? 'Adding...' : 'Add Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Incoming Buyer Order Requests */}
      <div className="bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-900">
              {lang === 'hi' ? 'ग्राहक ऑर्डर अनुरोध (Incoming Orders)' : 'Incoming Buyer Order Requests'}
            </h2>
            <p className="text-xs text-slate-500">
              {lang === 'hi' ? 'ठेकेदारों से प्राप्त ऑर्डर और RFQ कोटेशन प्रबंधित करें' : 'Manage incoming cart orders and quote requests from site contractors'}
            </p>
          </div>
          <button
            type="button"
            onClick={fetchSupplierOrders}
            className="px-3 py-1.5 border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{lang === 'hi' ? 'रीफ्रेश' : 'Refresh'}</span>
          </button>
        </div>

        {supplierOrders.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            {lang === 'hi' ? 'अभी कोई नया ऑर्डर अनुरोध नहीं है।' : 'No incoming order requests yet.'}
          </div>
        ) : (
          <div className="space-y-3">
            {supplierOrders.map((ord) => (
              <div key={ord._id} className="p-4 border border-slate-200 bg-[#FAF9F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-slate-950">{ord.orderCode}</span>
                    <span className="px-2 py-0.5 bg-white border border-slate-300 text-[10px] font-bold uppercase">
                      {ord.orderType}
                    </span>
                    <span className="text-slate-500">
                      {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">
                    {ord.contractorName} • {ord.phone}
                  </div>
                  <div className="text-slate-600">{ord.siteAddress}</div>
                  <div className="text-slate-800 font-medium pt-1">
                    {(ord.items || []).map((i) => `${i.quantity} ${i.unit} ${i.materialType} (${i.brand})`).join(' | ')}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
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
                    onChange={(e) => handleOrderStatusChange(ord._id, e.target.value)}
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
        </>
      )}
      </div>
    </div>
  );
};

export default SupplierDeskView;
