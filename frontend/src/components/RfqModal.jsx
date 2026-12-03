import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { validatePhone } from '../utils/validation';
import { useLang } from '../context/LangContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getMaterialUnitConfig, getNormalizedUnitPrice } from '../utils/materialUnits';
import api from '../services/api';

export const RfqModal = ({ isOpen, onClose, vendor, initialData }) => {
  const { t, lang } = useLang();
  const { buyerUser } = useAuth();
  const { recordSubmittedOrder } = useCart();

  const initialMat = initialData?.materialType || 'Cement';
  const initialCfg = getMaterialUnitConfig(initialMat);

  const [formData, setFormData] = useState({
    contractorName: buyerUser?.name || '',
    phone: buyerUser?.phone || '',
    siteAddress: '',
    materialType: initialMat,
    quantity: initialData?.quantity || initialCfg.defaultQty,
    unit: initialCfg.unit,
    projectNotes: initialData?.projectNotes || '',
  });
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      const mat = initialData?.materialType || 'Cement';
      const cfg = getMaterialUnitConfig(mat);
      setFormData((prev) => ({
        ...prev,
        contractorName: prev.contractorName || buyerUser?.name || '',
        phone: prev.phone || buyerUser?.phone || '',
        materialType: mat,
        quantity: initialData?.quantity !== undefined ? initialData.quantity : cfg.defaultQty,
        unit: cfg.unit,
        projectNotes: initialData?.projectNotes || '',
      }));
      setSubmittedOrder(null);
      setError(null);
    }
  }, [initialData, isOpen, buyerUser]);

  if (!isOpen || !vendor) return null;

  // Dynamic handler when material changes: automatically updates unit & quantity!
  const handleMaterialChange = (newMaterial) => {
    const cfg = getMaterialUnitConfig(newMaterial);
    setFormData((prev) => ({
      ...prev,
      materialType: newMaterial,
      unit: cfg.unit,
      quantity: cfg.defaultQty,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.contractorName || !formData.phone || !formData.siteAddress) {
      setError(
        lang === 'hi'
          ? 'कृपया नाम, फोन नंबर और साइट का पता भरें।'
          : 'Please complete Name, Phone, and Site Address.'
      );
      return;
    }

    const phoneCheck = validatePhone(formData.phone);
    if (!phoneCheck.isValid) {
      setError(phoneCheck.error);
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      // Find matching item from vendor inventory if available to get estimated rate
      const matchedInv = (vendor.inventory || []).find(
        (it) => it.materialType?.toLowerCase() === formData.materialType.toLowerCase()
      );
      const unitPrice = matchedInv ? getNormalizedUnitPrice(matchedInv) : 0;

      const res = await api.post('/orders', {
        contractorName: formData.contractorName.trim(),
        phone: formData.phone.trim(),
        email: buyerUser?.email || '',
        siteAddress: formData.siteAddress.trim(),
        projectNotes: formData.projectNotes.trim(),
        buyerUserId: buyerUser?._id || buyerUser?.id || null,
        ownerId: vendor._id,
        storeName: vendor.storeName,
        orderType: 'RFQ',
        items: [
          {
            inventoryId: matchedInv?._id || null,
            materialType: formData.materialType,
            brand: matchedInv?.brand || formData.materialType,
            quantity: Number(formData.quantity) || 1,
            unit: formData.unit,
            unitPrice,
            subtotal: Math.round(unitPrice * (Number(formData.quantity) || 1)),
          },
        ],
      });

      if (res.data?.success && res.data?.order) {
        recordSubmittedOrder(res.data.order);
        setSubmittedOrder(res.data.order);
      } else {
        throw new Error('Unexpected server response');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit order request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedOrder(null);
    onClose();
  };

  const activeCfg = getMaterialUnitConfig(formData.materialType);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 shadow-2xl p-5 sm:p-6 text-slate-900 max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <header className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-[#FDF3EF] text-orange-600 flex items-center justify-center font-bold text-xs">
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
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {submittedOrder ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-bold text-lg text-slate-900">
              {t('rfq.successTitle')}
            </h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              {t('rfq.successMsg')} <strong className="text-slate-900">{vendor.storeName}</strong> ({vendor.contactPerson} • {vendor.contact}).
            </p>
            <div className="p-3.5 bg-[#FAF9F7] border border-slate-200 text-xs text-slate-600 max-w-sm mx-auto text-left space-y-1">
              <div>Ref: <strong className="text-slate-900">{submittedOrder.orderCode}</strong></div>
              <div>
                {t('rfq.material')}: <strong className="text-slate-900">{formData.quantity} {formData.unit}</strong> ({formData.materialType})
              </div>
              <div>{t('rfq.siteAddress')}: {formData.siteAddress}</div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-2.5 bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors uppercase tracking-wider"
              >
                {t('rfq.close')}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            
            {/* Target Depot info */}
            <div className="p-3 bg-[#FAF9F7] border border-slate-200 text-slate-700">
              <span className="text-[11px] text-slate-400 block font-medium">{t('rfq.selectedYard')}:</span>
              <strong className="text-slate-900 text-sm block font-bold">{vendor.storeName}</strong>
              <div className="text-xs text-slate-500 mt-0.5">
                {vendor.city} ({vendor.pincode}) • {vendor.contactPerson} ({vendor.contact})
              </div>
            </div>

            {error && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-1.5">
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
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:bg-white focus:border-orange-600 transition-colors"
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
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:bg-white focus:border-orange-600 transition-colors"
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
                  onChange={(e) => handleMaterialChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:bg-white focus:border-orange-600 transition-colors"
                >
                  <option value="Cement">Cement (Bags 50kg)</option>
                  <option value="Steel/Saria">Steel / TMT (kg)</option>
                  <option value="Sand">Sand (Cubic Meter m³)</option>
                  <option value="Aggregate">Aggregate (Cubic Meter m³)</option>
                  <option value="Bricks">Bricks / Blocks (Pieces)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  {lang === 'hi'
                    ? `मात्रा (${activeCfg.unitLabelHi}) • न्यूनतम ${activeCfg.minQty}`
                    : `Quantity (${formData.unit}) • Min ${activeCfg.minQty}`}
                </label>
                <div className="flex items-stretch">
                  <input
                    type="number"
                    min={activeCfg.minQty}
                    step={activeCfg.step}
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                    onBlur={(e) => {
                      const val = Number(e.target.value) || activeCfg.minQty;
                      if (val < activeCfg.minQty) {
                        setFormData((prev) => ({ ...prev, quantity: activeCfg.minQty }));
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-r-0 border-slate-300 text-slate-900 focus:outline-none focus:bg-white focus:border-orange-600 transition-colors font-bold"
                  />
                  <span className="px-3 py-2.5 bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs flex items-center whitespace-nowrap">
                    {formData.unit}
                  </span>
                </div>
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
                className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:bg-white focus:border-orange-600 transition-colors"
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
                className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-slate-300 text-slate-900 focus:outline-none focus:bg-white focus:border-orange-600 transition-colors"
              />
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 border border-slate-300 text-slate-600 hover:bg-slate-50 text-center font-semibold text-xs transition-colors"
              >
                {lang === 'hi' ? 'रद्द' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? '...' : t('rfq.submit')}</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

export default RfqModal;
