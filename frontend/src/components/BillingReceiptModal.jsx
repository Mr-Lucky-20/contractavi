import React from 'react';
import { X, Printer, MessageCircle, ShieldCheck } from 'lucide-react';
import BuildPlusLogo from './BuildPlusLogo';

const formatINR = (val) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(val) || 0);

/**
 * Custom printable BUILDPLUS Billing Receipt / Invoice Modal.
 * Shows BUILDPLUS header -> Shop details -> Buyer details -> Itemized purchases -> GST & Total.
 */
export const BillingReceiptModal = ({ isOpen, onClose, order, shopInfo = null }) => {
  if (!isOpen || !order) return null;

  const items = Array.isArray(order.items) ? order.items : [];
  const computedSubtotal = items.reduce(
    (sum, it) => sum + (Number(it.subtotal) || (Number(it.unitPrice) || 0) * (Number(it.quantity) || 0)),
    0
  );
  const grandTotal = Number(order.totalEstimatedAmount) > 0 ? Number(order.totalEstimatedAmount) : computedSubtotal;
  const discount = Number(order.discountAmount) || 0;
  const taxAmount =
    order.taxAmount != null
      ? Number(order.taxAmount)
      : Math.round(((grandTotal * 18) / 118) * 100) / 100;
  const taxableValue = Math.max(0, Math.round((grandTotal - taxAmount + discount) * 100) / 100);

  const invoiceNo = order.orderCode || `BP-${String(order._id || '000000').slice(-6).toUpperCase()}`;
  const dateStr = order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : new Date().toLocaleString('en-IN');

  const shopName = shopInfo?.storeName || order.storeName || 'BUILDPLUS Verified Depot';
  const shopAddress = shopInfo?.physicalAddress
    ? `${shopInfo.physicalAddress}, ${shopInfo.city || ''} ${shopInfo.pincode ? `(${shopInfo.pincode})` : ''}`
    : shopInfo?.city || 'Chhattisgarh Supply Network';
  const shopPhone = shopInfo?.contact || '';
  const shopGst = shopInfo?.gstNumber || '';

  const shareOnWhatsApp = () => {
    const lines = [
      `*BUILDPLUS Billing Receipt*`,
      `Invoice: ${invoiceNo}`,
      `Date: ${dateStr}`,
      `Shop: ${shopName}`,
      `Customer: ${order.contractorName || 'Buyer'}`,
      `--- Items ---`,
      ...items.map(
        (it) =>
          `• ${it.brand || it.materialType}: ${it.quantity} ${it.unit} × ₹${it.unitPrice || 0} = ₹${
            it.subtotal || Math.round((it.unitPrice || 0) * (it.quantity || 0))
          }`
      ),
      `---`,
      `GST (18% incl.): ₹${taxAmount}`,
      `*Grand Total: ₹${grandTotal}*`,
      `Payment Mode: ${order.paymentMethod || 'UPI'}`,
      `Status: ${order.status || 'Pending'}`,
      `https://buildplus.shop`,
    ];
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white border border-slate-300 shadow-2xl overflow-hidden my-auto">
        {/* Top Action Bar (hidden when printing) */}
        <div className="print:hidden px-4 py-3 bg-[#163A5F] text-white flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider">Billing Receipt / Invoice</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={shareOnWhatsApp}
              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-2.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-bold inline-flex items-center gap-1"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 hover:bg-white/10 text-white"
              aria-label="Close receipt"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div className="p-5 sm:p-7 space-y-5 text-xs text-slate-900 bg-white">
          {/* 1. BUILDPLUS Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-2 border-[#163A5F]">
            <div className="space-y-1">
              <BuildPlusLogo size="md" />
              <div className="text-[11px] text-slate-500 font-medium">
                Your Local Construction Materials Marketplace • buildplus.shop
              </div>
              <div className="text-[11px] text-slate-500">
                Support: +91 99265 87416 • IS 456 &amp; CPWD Verified Supply
              </div>
            </div>
            <div className="sm:text-right space-y-1">
              <span className="inline-block px-2.5 py-0.5 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[10px] font-extrabold uppercase tracking-wider">
                Tax Invoice / Receipt
              </span>
              <div className="font-mono font-extrabold text-sm text-slate-950">{invoiceNo}</div>
              <div className="text-[11px] text-slate-500">{dateStr}</div>
              <div className="text-[11px] font-bold text-[#163A5F]">
                Mode: {order.paymentMethod || 'UPI'} • Status: {order.status || 'Pending'}
              </div>
            </div>
          </div>

          {/* 2. Shop / Supplier Details + Customer Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 bg-[#FAF9F7] border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 block">
                Sold By (Depot / Shop)
              </span>
              <div className="font-extrabold text-sm text-slate-950">{shopName}</div>
              <div className="text-slate-600">{shopAddress}</div>
              {shopPhone && <div className="text-slate-600">Phone: {shopPhone}</div>}
              {shopGst && <div className="font-mono text-[11px] text-slate-700">GSTIN: {shopGst}</div>}
            </div>

            <div className="p-3.5 bg-[#FAF9F7] border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#163A5F] block">
                Billed To (Customer / Site)
              </span>
              <div className="font-extrabold text-sm text-slate-950">
                {order.contractorName || 'Walk-in Buyer'}
              </div>
              <div className="text-slate-600">{order.siteAddress || 'Chhattisgarh'}</div>
              {order.phone && <div className="text-slate-600">Phone: {order.phone}</div>}
              {order.email && <div className="text-slate-500">{order.email}</div>}
            </div>
          </div>

          {/* 3. Purchased Items Table */}
          <div className="border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[460px]">
              <thead>
                <tr className="bg-[#163A5F] text-white text-[10px] uppercase tracking-wider">
                  <th className="py-2.5 px-3 font-bold">#</th>
                  <th className="py-2.5 px-3 font-bold">Material / Item</th>
                  <th className="py-2.5 px-3 font-bold">Category</th>
                  <th className="py-2.5 px-3 font-bold text-right">Qty</th>
                  <th className="py-2.5 px-3 font-bold text-right">Rate</th>
                  <th className="py-2.5 px-3 font-bold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((it, idx) => {
                  const lineAmt =
                    Number(it.subtotal) || Math.round((Number(it.unitPrice) || 0) * (Number(it.quantity) || 0) * 100) / 100;
                  return (
                    <tr key={idx} className="hover:bg-[#FAF9F7]">
                      <td className="py-2.5 px-3 text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{it.brand || it.materialType}</td>
                      <td className="py-2.5 px-3 text-slate-600">{it.materialType}</td>
                      <td className="py-2.5 px-3 text-right font-semibold">
                        {it.quantity} {it.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600">{formatINR(it.unitPrice)}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-950">{formatINR(lineAmt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 4. Totals Summary */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Computer-generated receipt via BUILDPLUS. Valid for order &amp; delivery verification.</span>
            </div>

            <div className="w-full sm:w-64 space-y-1.5 bg-[#FAF9F7] border border-slate-200 p-3.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Subtotal:</span>
                <span className="font-semibold text-slate-900">{formatINR(taxableValue)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount:</span>
                  <span className="font-semibold">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>GST (18% incl.):</span>
                <span className="font-semibold text-slate-900">{formatINR(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-slate-950 pt-2 border-t border-slate-300">
                <span>Grand Total:</span>
                <span className="text-orange-600">{formatINR(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingReceiptModal;
