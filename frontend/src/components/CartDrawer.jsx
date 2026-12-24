import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Package,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useGeo } from '../context/GeoContext';
import { useLang } from '../context/LangContext';
import api from '../services/api';

export const CartDrawer = ({ onViewOrderHistory }) => {
  const {
    cartItems,
    cartTotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    recordSubmittedOrder,
  } = useCart();
  const { buyerUser } = useAuth();
  const { locationName, pincode } = useGeo();
  const { lang } = useLang();

  const [contractorName, setContractorName] = useState(buyerUser?.name || '');
  const [phone, setPhone] = useState(buyerUser?.phone || '');
  const [siteAddress, setSiteAddress] = useState(
    locationName ? `${locationName}${pincode ? ` (${pincode})` : ''}` : ''
  );
  const [projectNotes, setProjectNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [createdOrders, setCreatedOrders] = useState(null);

  useEffect(() => {
    if (buyerUser) {
      if (!contractorName) setContractorName(buyerUser.name || '');
      if (!phone) setPhone(buyerUser.phone || '');
    }
  }, [buyerUser]);

  if (!isCartOpen) return null;

  const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    if (!contractorName.trim() || !phone.trim() || !siteAddress.trim()) {
      setError(
        lang === 'hi'
          ? 'कृपया नाम, मोबाइल नंबर और डिलीवरी पता भरें।'
          : 'Please enter your Name, Phone, and Site Delivery Address.'
      );
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      // Group cart items by vendorId so each supplier receives their own order request
      const grouped = new Map();
      for (const item of cartItems) {
        if (!grouped.has(item.vendorId)) {
          grouped.set(item.vendorId, {
            ownerId: item.vendorId,
            storeName: item.storeName,
            items: [],
          });
        }
        grouped.get(item.vendorId).items.push({
          inventoryId: item.inventoryId,
          materialType: item.materialType,
          brand: item.brand,
          quantity: Number(item.quantity),
          unit: item.unit,
          unitPrice: Number(item.unitPrice) || 0,
          subtotal: Math.round((Number(item.unitPrice) || 0) * (Number(item.quantity) || 0)),
        });
      }

      const submittedList = [];
      for (const group of grouped.values()) {
        const res = await api.post('/orders', {
          contractorName: contractorName.trim(),
          phone: phone.trim(),
          email: buyerUser?.email || '',
          siteAddress: siteAddress.trim(),
          projectNotes: projectNotes.trim(),
          paymentMethod,
          buyerUserId: buyerUser?._id || buyerUser?.id || null,
          ownerId: group.ownerId,
          storeName: group.storeName,
          orderType: 'CartOrder',
          items: group.items,
        });
        if (res.data?.success && res.data?.order) {
          recordSubmittedOrder(res.data.order);
          submittedList.push(res.data.order);
        }
      }

      setCreatedOrders(submittedList);
      clearCart();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not submit order request. Please verify details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 text-slate-900">
        
        {/* Drawer Header */}
        <header className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#FAF9F7]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-orange-600 text-white flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-base text-slate-900">
                {lang === 'hi' ? 'सामग्री कार्ट' : 'Material Cart'}
              </h2>
              <span className="text-xs text-slate-500">
                {cartItems.length} {lang === 'hi' ? 'आइटम चयनित' : 'items selected'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setCreatedOrders(null);
              setIsCartOpen(false);
            }}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {createdOrders ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <div className="space-y-1">
                <h3 className="font-bold text-lg text-slate-900">
                  {lang === 'hi' ? 'ऑर्डर अनुरोध सफलतापूर्वक भेजा गया!' : 'Order Request Submitted!'}
                </h3>
                <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                  {lang === 'hi'
                    ? 'आपका ऑर्डर अनुरोध सप्लायर को भेज दिया गया है। आप इसे ऑर्डर हिस्ट्री में देख सकते हैं।'
                    : 'Your material order request has been dispatched to the depot and saved in your Order History.'}
                </p>
              </div>

              <div className="space-y-2 text-left">
                {createdOrders.map((ord) => (
                  <div
                    key={ord._id || ord.orderCode}
                    className="p-3 bg-[#FDF3EF] border border-orange-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{ord.orderCode}</span>
                      <span className="text-orange-700">{formatINR(ord.totalEstimatedAmount)}</span>
                    </div>
                    <div className="text-slate-600">{ord.storeName}</div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCreatedOrders(null);
                    setIsCartOpen(false);
                    if (onViewOrderHistory) onViewOrderHistory();
                  }}
                  className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs tracking-wide uppercase transition-colors"
                >
                  {lang === 'hi' ? 'ऑर्डर रिक्वेस्ट पेज देखें' : 'View Order Requests & History'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreatedOrders(null);
                    setIsCartOpen(false);
                  }}
                  className="w-full py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-xs"
                >
                  {lang === 'hi' ? 'बंद करें' : 'Continue Browsing'}
                </button>
              </div>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 bg-[#FDF3EF] text-orange-600 flex items-center justify-center mx-auto">
                <Package className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-base text-slate-900">
                {lang === 'hi' ? 'आपका कार्ट खाली है' : 'Your Material Cart is Empty'}
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                {lang === 'hi'
                  ? 'मार्केटप्लेस से सीमेंट, सरिया (kg), रेत (m³) या गिट्टी कार्ट में जोड़ें।'
                  : 'Add Cement, TMT Steel (kg), Sand (m³), or Bricks from any verified depot to place an order request.'}
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items List */}
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={item.key}
                    className="p-3.5 bg-white border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 block">
                          {item.materialType}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 leading-tight">
                          {item.brand}
                        </h4>
                        <span className="text-[11px] text-slate-500 block mt-0.5">
                          {item.storeName}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-slate-300 bg-[#FAF9F7]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, Math.max(item.minQty || 1, item.quantity - (item.step || 1)))
                          }
                          className="p-1.5 text-slate-700 hover:bg-slate-200"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min={item.minQty || 1}
                          step={item.step || 1}
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.key, e.target.value)}
                          className="w-16 text-center text-xs font-bold bg-transparent py-1 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + (item.step || 1))}
                          className="p-1.5 text-slate-700 hover:bg-slate-200"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-bold text-slate-900">
                          {formatINR(item.unitPrice * item.quantity)}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {formatINR(item.unitPrice)} / {item.unit}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Request Checkout Form */}
              <form id="cart-checkout-form" onSubmit={handleCheckout} className="pt-3 border-t border-slate-200 space-y-3 text-xs">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                  {lang === 'hi' ? 'डिलीवरी एवं संपर्क विवरण' : 'Delivery & Site Details'}
                </h3>

                {error && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      {lang === 'hi' ? 'नाम / फर्म' : 'Name / Firm'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={contractorName}
                      onChange={(e) => setContractorName(e.target.value)}
                      placeholder="e.g. Rajesh Patel"
                      className="w-full px-3 py-2 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      {lang === 'hi' ? 'मोबाइल नंबर' : 'Phone'} *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98261..."
                      className="w-full px-3 py-2 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {lang === 'hi' ? 'साइट पता' : 'Delivery Site Address'} *
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      required
                      value={siteAddress}
                      onChange={(e) => setSiteAddress(e.target.value)}
                      placeholder="Plot / Ward, Area, City"
                      className="w-full pl-8 pr-3 py-2 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {lang === 'hi' ? 'भुगतान का तरीका' : 'Payment Mode'}
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash on Delivery</option>
                    <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                    <option value="Card">Card</option>
                    <option value="Credit">Site Credit</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {lang === 'hi' ? 'अतिरिक्त नोट (वैकल्पिक)' : 'Notes (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={projectNotes}
                    onChange={(e) => setProjectNotes(e.target.value)}
                    placeholder="e.g. Morning delivery preferred"
                    className="w-full px-3 py-2 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:border-orange-600"
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && !createdOrders && (
          <footer className="p-4 border-t border-slate-200 bg-[#FAF9F7] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-600">
                {lang === 'hi' ? 'अनुमानित कुल:' : 'Estimated Total:'}
              </span>
              <span className="font-extrabold text-lg text-slate-950">
                {formatINR(cartTotal)}
              </span>
            </div>

            <button
              type="submit"
              form="cart-checkout-form"
              disabled={submitting}
              className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <span>
                {submitting
                  ? lang === 'hi'
                    ? 'अनुरोध भेजा जा रहा है...'
                    : 'Submitting Order...'
                  : lang === 'hi'
                  ? 'ऑर्डर अनुरोध भेजें'
                  : 'Place Order Request'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </footer>
        )}

      </div>
    </div>
  );
};

export default CartDrawer;
