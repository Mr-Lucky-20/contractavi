import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, AlertCircle, Building2 } from 'lucide-react';
import { validatePhone } from '../utils/validation';

export const RfqModal = ({ isOpen, onClose, vendor, initialData }) => {
  const [formData, setFormData] = useState({
    contractorName: '',
    phone: '',
    siteAddress: '',
    materialType: initialData?.materialType || 'Cement',
    quantity: initialData?.quantity || 100,
    projectNotes: initialData?.projectNotes || '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData((prev) => ({
        ...prev,
        materialType: initialData.materialType || prev.materialType,
        quantity: initialData.quantity !== undefined ? initialData.quantity : prev.quantity,
        projectNotes: initialData.projectNotes || prev.projectNotes,
      }));
    }
  }, [initialData, isOpen]);

  if (!isOpen || !vendor) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.contractorName || !formData.phone || !formData.siteAddress) {
      setError('Please complete Contractor Name, Phone, and Site Address.');
      return;
    }

    const phoneCheck = validatePhone(formData.phone);
    if (!phoneCheck.isValid) {
      setError(phoneCheck.error);
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-panel p-5 sm:p-6 text-slate-900 max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <header className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center font-bold font-mono">
              RFQ
            </div>
            <div>
              <h2 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                Direct Site Quote Request
              </h2>
              <span className="text-[11px] text-slate-400 font-mono">
                Dispatches directly to depot manager
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {submitted ? (
          <div className="py-8 text-center space-y-3 font-mono">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-headline font-bold text-lg text-slate-900">
              RFQ Successfully Dispatched
            </h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              Your formal quote request has been routed directly to <strong className="text-slate-900">{vendor.storeName}</strong> ({vendor.contactPerson} • {vendor.contact}).
            </p>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600 max-w-sm mx-auto text-left space-y-1">
              <div>Reference ID: <strong className="text-slate-900 font-mono">#RFQ-{Math.floor(100000 + Math.random() * 900000)}</strong></div>
              <div>Material: {formData.quantity} Units of {formData.materialType}</div>
              <div>Site: {formData.siteAddress}</div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs uppercase tracking-wider hover:bg-slate-800"
              >
                Return to Directory
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs font-mono">
            
            {/* Target Depot info */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Selected Yard:</span>
              <strong className="text-slate-900 text-sm block font-headline">{vendor.storeName}</strong>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Delivery Corridor: {vendor.operationalRadiusKm || 35} km • Manager Phone: {vendor.contact}
              </div>
            </div>

            {error && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 uppercase font-bold text-[10px] mb-1">
                  Contractor / Firm Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.contractorName}
                  onChange={(e) => setFormData({ ...formData, contractorName: e.target.value })}
                  placeholder="e.g. Apex Builders & Infra"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase font-bold text-[10px] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98261 12345"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 uppercase font-bold text-[10px] mb-1">
                  Material Type
                </label>
                <select
                  value={formData.materialType}
                  onChange={(e) => setFormData({ ...formData, materialType: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
                >
                  <option value="Cement">Cement (PPC / OPC 53G)</option>
                  <option value="Steel/Saria">Steel / TMT Fe-550D</option>
                  <option value="Bricks">Bricks / AAC Blocks</option>
                  <option value="Sand">Sand (M-Sand / River)</option>
                  <option value="Aggregate">Aggregate 10mm / 20mm</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 uppercase font-bold text-[10px] mb-1">
                  Required Quantity (Units)
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900 font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-600 uppercase font-bold text-[10px] mb-1">
                Site Delivery Address *
              </label>
              <textarea
                rows="2"
                required
                value={formData.siteAddress}
                onChange={(e) => setFormData({ ...formData, siteAddress: e.target.value })}
                placeholder="Plot/Ward number, Landmark, District, Pincode..."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label className="block text-slate-600 uppercase font-bold text-[10px] mb-1">
                Technical Notes / Dispatch Details
              </label>
              <input
                type="text"
                value={formData.projectNotes}
                onChange={(e) => setFormData({ ...formData, projectNotes: e.target.value })}
                placeholder="e.g. Unloading crane required at site"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 text-center font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Site RFQ</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

export default RfqModal;
