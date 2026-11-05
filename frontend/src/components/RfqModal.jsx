import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, AlertCircle, Building2 } from 'lucide-react';
import { validatePhone } from '../utils/validation';
import { useLang } from '../context/LangContext';

export const RfqModal = ({ isOpen, onClose, vendor, initialData }) => {
  const { t, lang } = useLang();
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
      setError(lang === 'hi' ? 'कृपया नाम, फोन नंबर और साइट का पता भरें।' : 'Please complete Name, Phone, and Site Address.');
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
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-900 max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <header className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
              RFQ
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg text-slate-900 leading-tight">
                {t('rfq.title')}
              </h2>
              <span className="text-xs text-slate-500">
                {t('rfq.subtitle')}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-bold text-lg text-slate-900">
              {t('rfq.successTitle')}
            </h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              {t('rfq.successMsg')} <strong className="text-slate-900">{vendor.storeName}</strong> ({vendor.contactPerson} • {vendor.contact}).
            </p>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 max-w-sm mx-auto text-left space-y-1">
              <div>Ref: <strong className="text-slate-900">#RFQ-{Math.floor(100000 + Math.random() * 900000)}</strong></div>
              <div>{t('rfq.material')}: {formData.quantity} Units ({formData.materialType})</div>
              <div>{t('rfq.siteAddress')}: {formData.siteAddress}</div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors"
              >
                {t('rfq.close')}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            
            {/* Target Depot info */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700">
              <span className="text-[11px] text-slate-400 block font-medium">{t('rfq.selectedYard')}:</span>
              <strong className="text-slate-900 text-sm block font-bold">{vendor.storeName}</strong>
              <div className="text-xs text-slate-500 mt-0.5">
                {vendor.city} ({vendor.pincode}) • {vendor.contactPerson} ({vendor.contact})
              </div>
            </div>

            {error && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'ठेकेदार / फर्म का नाम' : 'Contractor / Firm Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={formData.contractorName}
                  onChange={(e) => setFormData({ ...formData, contractorName: e.target.value })}
                  placeholder="e.g. Apex Builders & Infra"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi' ? 'मोबाइल नंबर' : 'Phone Number'} *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98261 12345"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {t('rfq.material')}
                </label>
                <select
                  value={formData.materialType}
                  onChange={(e) => setFormData({ ...formData, materialType: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                >
                  <option value="Cement">Cement (PPC / OPC 53G)</option>
                  <option value="Steel/Saria">Steel / TMT Fe-550D</option>
                  <option value="Bricks">Bricks / AAC Blocks</option>
                  <option value="Sand">Sand (M-Sand / River)</option>
                  <option value="Aggregate">Aggregate 10mm / 20mm</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {t('rfq.quantity')}
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold text-xs mb-1">
                {t('rfq.siteAddress')} *
              </label>
              <textarea
                rows="2"
                required
                value={formData.siteAddress}
                onChange={(e) => setFormData({ ...formData, siteAddress: e.target.value })}
                placeholder="Plot/Ward number, Landmark, District, Pincode..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold text-xs mb-1">
                {t('rfq.notes')}
              </label>
              <input
                type="text"
                value={formData.projectNotes}
                onChange={(e) => setFormData({ ...formData, projectNotes: e.target.value })}
                placeholder="e.g. Unloading crane required at site"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
              />
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 text-center font-semibold text-xs transition-colors"
              >
                {lang === 'hi' ? 'रद्द' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t('rfq.submit')}</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

export default RfqModal;
