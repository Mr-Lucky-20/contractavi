import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { validatePhone } from '../../utils/validation';

export const RfqModal = ({ isOpen, onClose, vendor, initialData }) => {
  const [formData, setFormData] = useState({
    contractorName: '',
    phone: '',
    siteAddress: '',
    materialType: initialData?.materialType || 'Cement',
    quantity: initialData?.quantity || 100,
    deliveryDate: '',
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
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#18191B]/60"
    >
      <div className="relative w-full max-w-lg bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs shadow-lg p-5 sm:p-6 text-[#18191B] max-h-[92vh] overflow-y-auto">
        <header className="flex items-center justify-between pb-3 border-b border-[#D6D3CD] mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#18191B] text-[#FAF9F5] rounded-xs flex items-center justify-center">
              <FileText className="w-3.5 h-3.5 text-[#C26E2D]" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#C26E2D] uppercase font-bold tracking-wider block">
                DIRECT SITE DISPATCH
              </span>
              <h2 id="rfq-dialog-title" className="font-headline font-bold text-base sm:text-lg text-[#18191B]">
                Request for Quotation (RFQ)
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 border border-[#D6D3CD] rounded-xs text-[#5C5E62] hover:text-[#18191B] hover:bg-[#FAF9F5] transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {submitted ? (
          <article className="py-8 text-center space-y-3 font-mono">
            <CheckCircle2 className="w-10 h-10 text-[#1E7B45] mx-auto" />
            <h3 className="font-headline font-bold text-lg text-[#18191B]">
              RFQ Successfully Dispatched
            </h3>
            <p className="text-xs text-[#5C5E62] max-w-sm mx-auto leading-relaxed">
              Your inquiry has been routed directly to <strong className="text-[#18191B]">{vendor.storeName}</strong> ({vendor.contactPerson} • {vendor.contact}).
            </p>
            <div className="p-3 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs text-[11px] text-[#5C5E62] max-w-sm mx-auto">
              <div>Reference Code: <strong className="text-[#18191B]">#RFQ-{Math.floor(100000 + Math.random() * 900000)}</strong></div>
              <div>Material: {formData.quantity} Units of {formData.materialType}</div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 bg-[#18191B] text-[#FAF9F5] font-mono text-xs uppercase tracking-wider font-bold rounded-xs hover:bg-[#C26E2D]"
              >
                Return to Registry
              </button>
            </div>
          </article>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 font-mono text-xs">
            <aside aria-label="Target Yard" className="p-3 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs">
              <span className="text-[10px] text-[#5C5E62] uppercase block">Selected Depot:</span>
              <strong className="text-[#18191B] text-sm block">{vendor.storeName}</strong>
              <div className="text-[11px] text-[#5C5E62] mt-0.5">
                Delivery Corridor: {vendor.operationalRadiusKm || 35} km • Manager Phone: {vendor.contact}
              </div>
            </aside>

            {error && (
              <div className="p-2.5 bg-[#FFEBEE] border border-[#EF9A9A] rounded-xs text-[#BA2525] text-xs flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <fieldset className="border-0 p-0 m-0 space-y-3">
              <legend className="sr-only">Contractor Details</legend>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    Contractor / Builder Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.contractorName}
                    onChange={(e) => setFormData({ ...formData, contractorName: e.target.value })}
                    placeholder="e.g. Apex Infra Projects"
                    className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    Site Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98261 12345"
                    className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    Material Required
                  </label>
                  <select
                    value={formData.materialType}
                    onChange={(e) => setFormData({ ...formData, materialType: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  >
                    <option value="Cement">Cement (PPC/OPC 53G)</option>
                    <option value="Steel/Saria">Steel / TMT Fe-550D</option>
                    <option value="Bricks">Bricks / Fly-Ash Blocks</option>
                    <option value="Sand">Sand (M-Sand / River)</option>
                    <option value="Aggregate">Aggregate 10mm / 20mm</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                    Quantity (Bags / MT / cu.ft)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                  Site Delivery Location *
                </label>
                <textarea
                  rows="2"
                  required
                  value={formData.siteAddress}
                  onChange={(e) => setFormData({ ...formData, siteAddress: e.target.value })}
                  placeholder="Plot/Ward number, Landmark, District, Pincode..."
                  className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                />
              </div>

              <div>
                <label className="block text-[#5C5E62] mb-1 uppercase text-[10px] font-bold">
                  Technical Specifications / Dispatch Notes
                </label>
                <input
                  type="text"
                  value={formData.projectNotes}
                  onChange={(e) => setFormData({ ...formData, projectNotes: e.target.value })}
                  placeholder="e.g. Unloading crane required at site by 08:00 AM"
                  className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-[#18191B] focus:outline-none focus:border-[#18191B]"
                />
              </div>
            </fieldset>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs text-[#18191B] hover:bg-[#FAF9F5] text-center"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#18191B] hover:bg-[#C26E2D] text-[#FAF9F5] uppercase tracking-wider font-bold rounded-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit RFQ</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

export default RfqModal;
