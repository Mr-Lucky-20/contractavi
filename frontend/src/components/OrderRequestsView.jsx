import React, { useState, useEffect, useCallback } from 'react';
import {
  ClipboardList,
  Search,
  RefreshCw,
  MapPin,
  Phone,
  Package,
  Clock,
  CheckCircle2,
  Truck,
  ArrowRight,
  ShoppingCart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLang } from '../context/LangContext';
import api from '../services/api';

const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Quoted: 'bg-blue-50 text-blue-800 border-blue-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Dispatched: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Delivered: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
};

export const OrderRequestsView = ({ onNavigateMarketplace, onOpenCart }) => {
  const { buyerUser } = useAuth();
  const { getLocalOrderCodes, getLocalOrdersCache, cartCount } = useCart();
  const { lang } = useLang();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lookupPhone, setLookupPhone] = useState(buyerUser?.phone || '');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchOrders = useCallback(async (overridePhone = null) => {
    setLoading(true);
    try {
      const codes = getLocalOrderCodes();
      const params = {};
      if (buyerUser?._id || buyerUser?.id) params.buyerUserId = buyerUser._id || buyerUser.id;
      if (buyerUser?.email) params.email = buyerUser.email;
      const phoneToUse = overridePhone !== null ? overridePhone : lookupPhone;
      if (phoneToUse && phoneToUse.trim()) params.phone = phoneToUse.trim();
      if (codes.length > 0) params.orderCodes = codes.join(',');

      let serverOrders = [];
      if (Object.keys(params).length > 0) {
        const res = await api.get('/orders/my-orders', { params });
        if (res.data?.success && Array.isArray(res.data.orders)) {
          serverOrders = res.data.orders;
        }
      }

      // Merge with local cache in case any order was just placed offline/guest
      const cached = getLocalOrdersCache();
      const mergedMap = new Map();
      for (const ord of serverOrders) {
        mergedMap.set(ord.orderCode, ord);
      }
      for (const ord of cached) {
        if (!mergedMap.has(ord.orderCode)) {
          mergedMap.set(ord.orderCode, ord);
        }
      }

      const combined = Array.from(mergedMap.values()).sort(
        (a, b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now())
      );
      setOrders(combined);
    } catch (err) {
      console.error('Error loading order history:', err);
      setOrders(getLocalOrdersCache());
    } finally {
      setLoading(false);
    }
  }, [buyerUser, lookupPhone]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);

  const filteredOrders = orders.filter(
    (ord) => statusFilter === 'All' || ord.status === statusFilter
  );

  return (
    <div className="bg-white min-h-screen">
      {/* Editorial Header */}
      <section className="border-b border-slate-200 bg-[#FAF9F7] py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-block px-2.5 py-1 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[11px] font-bold uppercase tracking-wider">
              {lang === 'hi' ? 'ऑर्डर ट्रैकिंग एवं पिछला इतिहास' : 'Procurement History & Tracking'}
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
              {lang === 'hi' ? 'ऑर्डर अनुरोध एवं पिछली हिस्ट्री' : 'Order Requests & Previous History'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              {lang === 'hi'
                ? 'आपके द्वारा भेजे गए सभी RFQ और कार्ट ऑर्डर अनुरोध, उनके भाव और डिलीवरी स्थिति यहाँ देखें।'
                : 'Track all your submitted material order requests, supplier quotations, and previous procurement history in one place.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {cartCount > 0 && (
              <button
                type="button"
                onClick={onOpenCart}
                className="px-4 py-2.5 bg-[#FDF3EF] border border-orange-300 text-orange-800 font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-orange-100 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{lang === 'hi' ? `कार्ट देखें (${cartCount})` : `View Cart (${cartCount})`}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onNavigateMarketplace}
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors"
            >
              <span>{lang === 'hi' ? 'नया ऑर्डर बनाएं' : 'Browse Materials'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Lookup & Filter Bar */}
      <section className="border-b border-slate-200 bg-white py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchOrders(lookupPhone);
            }}
            className="flex items-center gap-2 flex-1 max-w-md"
          >
            <div className="relative flex-1">
              <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={lookupPhone}
                onChange={(e) => setLookupPhone(e.target.value)}
                placeholder={
                  lang === 'hi'
                    ? 'पिछले ऑर्डर खोजने के लिए मोबाइल नंबर डालें...'
                    : 'Enter phone number to fetch previous history...'
                }
                className="w-full pl-9 pr-3 py-2 bg-[#FAF9F7] border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-orange-600"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'खोजें' : 'Find'}</span>
            </button>
          </form>

          <div className="flex items-center gap-2 overflow-x-auto">
            {['All', 'Pending', 'Quoted', 'Confirmed', 'Dispatched', 'Delivered'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {st}
              </button>
            ))}

            <button
              type="button"
              onClick={() => fetchOrders()}
              className="p-2 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              title="Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </section>

      {/* Orders List */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {loading && orders.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            {lang === 'hi' ? 'ऑर्डर हिस्ट्री लोड हो रही है...' : 'Loading order requests...'}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="max-w-lg mx-auto py-16 text-center border border-slate-200 bg-[#FAF9F7] p-8 space-y-3">
            <div className="w-12 h-12 bg-[#FDF3EF] text-orange-600 flex items-center justify-center mx-auto">
              <ClipboardList className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">
              {lang === 'hi' ? 'अभी तक कोई ऑर्डर अनुरोध नहीं मिला' : 'No Order Requests Found'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {lang === 'hi'
                ? 'मार्केटप्लेस से किसी भी सामग्री को कार्ट में जोड़ें या कोटेशन (RFQ) भेजें — आपका पूरा इतिहास यहाँ सुरक्षित रहेगा।'
                : 'Add materials to your Cart or send a Request for Quote (RFQ) from the Marketplace. All your orders will appear here.'}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onNavigateMarketplace}
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
              >
                <span>{lang === 'hi' ? 'मार्केटप्लेस पर जाएं' : 'Explore Marketplace'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((ord) => (
              <article
                key={ord._id || ord.orderCode}
                className="border border-slate-200 bg-white hover:border-slate-300 transition-colors"
              >
                {/* Card Header */}
                <div className="p-4 sm:p-5 bg-[#FAF9F7] border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono font-bold text-sm text-slate-950">
                        {ord.orderCode}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 text-[11px] font-bold border ${
                          STATUS_STYLES[ord.status] || STATUS_STYLES.Pending
                        }`}
                      >
                        {ord.status}
                      </span>
                      <span className="px-2 py-0.5 bg-white border border-slate-200 text-[10px] font-semibold text-slate-600 uppercase">
                        {ord.orderType === 'RFQ' ? 'RFQ Quote' : 'Cart Order'}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-slate-900">{ord.storeName}</h3>
                  </div>

                  <div className="sm:text-right space-y-0.5">
                    <div className="text-xs text-slate-500 flex items-center sm:justify-end gap-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        {ord.createdAt
                          ? new Date(ord.createdAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Just now'}
                      </span>
                    </div>
                    {ord.totalEstimatedAmount > 0 && (
                      <div className="text-lg font-extrabold text-slate-950">
                        {formatINR(ord.totalEstimatedAmount)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Items Table */}
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="border border-slate-200 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                        <tr>
                          <th className="py-2 px-3">{lang === 'hi' ? 'सामग्री' : 'Material'}</th>
                          <th className="py-2 px-3">{lang === 'hi' ? 'ब्रांड' : 'Brand / Grade'}</th>
                          <th className="py-2 px-3">{lang === 'hi' ? 'मात्रा' : 'Quantity'}</th>
                          <th className="py-2 px-3 text-right">{lang === 'hi' ? 'अनुमानित राशि' : 'Est. Subtotal'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(ord.items || []).map((item, idx) => (
                          <tr key={idx}>
                            <td className="py-2.5 px-3 font-semibold text-slate-900">
                              {item.materialType}
                            </td>
                            <td className="py-2.5 px-3 text-slate-700">{item.brand}</td>
                            <td className="py-2.5 px-3 font-bold text-slate-900">
                              {item.quantity} {item.unit}
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold text-slate-900">
                              {item.subtotal > 0 ? formatINR(item.subtotal) : 'Quote Requested'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Delivery Site Info */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 pt-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                      <span>
                        <strong className="text-slate-800">{ord.contractorName}</strong> ({ord.phone}) • {ord.siteAddress}
                      </span>
                    </div>
                    {ord.projectNotes && (
                      <div className="text-slate-500 italic">Note: {ord.projectNotes}</div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default OrderRequestsView;
