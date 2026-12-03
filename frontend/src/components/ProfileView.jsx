import React from 'react';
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { useGeo } from '../context/GeoContext';

export const ProfileView = ({
  onNavigateOrders,
  onNavigateSupplierDesk,
  onNavigateMarketplace,
  onOpenUserLogin,
  onOpenSupplierLogin,
  onLogoutDone,
}) => {
  const {
    owner,
    buyerUser,
    isSupplierAuthenticated,
    isUserAuthenticated,
    logoutSupplier,
    logoutUser,
  } = useAuth();
  const { lang } = useLang();
  const { locationName } = useGeo();

  // Not logged in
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
            ? 'खरीदार या सप्लायर के रूप में लॉगिन करके अपना नाम, पता, फोन नंबर और खाता विवरण देखें।'
            : 'Sign in as a Contractor / Buyer or Depot Supplier to view your personal profile, contact details, and saved address.'}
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

  const isSupplier = isSupplierAuthenticated;
  const profileName = isSupplier ? owner?.storeName : buyerUser?.name;
  const contactName = isSupplier ? owner?.contactPerson : buyerUser?.name;
  const email = isSupplier ? owner?.email : buyerUser?.email;
  const phone = isSupplier ? owner?.contact : buyerUser?.phone;
  const city = isSupplier ? owner?.city : buyerUser?.city || locationName;
  const address = isSupplier
    ? `${owner?.physicalAddress || ''}${owner?.city ? `, ${owner.city}` : ''}${owner?.pincode ? ` (${owner.pincode})` : ''}`
    : `${buyerUser?.city || locationName || 'Chhattisgarh'}`;

  const handleLogout = () => {
    if (isSupplier) logoutSupplier();
    else logoutUser();
    if (onLogoutDone) onLogoutDone();
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <section className="border-b border-slate-200 bg-[#FAF9F7] py-10 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-orange-600 text-white flex items-center justify-center text-2xl font-extrabold uppercase shrink-0">
              {(profileName || 'U').charAt(0)}
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[10px] font-bold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  {isSupplier
                    ? lang === 'hi'
                      ? 'सत्यापित सप्लायर डिपो'
                      : 'Verified Yard Supplier'
                    : buyerUser?.role || (lang === 'hi' ? 'ठेकेदार / खरीदार' : 'Contractor / Buyer')}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
                {profileName}
              </h1>
              <p className="text-xs text-slate-500">{email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="self-start sm:self-center px-4 py-2 border border-slate-300 hover:border-rose-400 hover:text-rose-700 text-slate-700 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors bg-white"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{lang === 'hi' ? 'लॉगआउट' : 'Logout'}</span>
          </button>
        </div>
      </section>

      {/* Self Details Grid */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="border border-slate-200 bg-white">
          <div className="px-6 py-4 border-b border-slate-200 bg-[#FAF9F7]">
            <h2 className="font-bold text-sm uppercase tracking-wider text-slate-900">
              {lang === 'hi' ? 'व्यक्तिगत एवं खाता विवरण (Self Details)' : 'Account & Self Details'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-3">
                <User className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                    {isSupplier
                      ? lang === 'hi'
                        ? 'प्रबंधक / संपर्क व्यक्ति'
                        : 'Contact Person'
                      : lang === 'hi'
                      ? 'पूरा नाम'
                      : 'Full Name'}
                  </span>
                  <span className="text-sm font-bold text-slate-950">{contactName || '—'}</span>
                </div>
              </div>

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
                  <span className="text-sm font-bold text-slate-950">{email || '—'}</span>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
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
        </div>

        {/* Quick Navigation */}
        <div className="flex flex-wrap items-center gap-3">
          {isSupplier ? (
            <button
              type="button"
              onClick={onNavigateSupplierDesk}
              className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
            >
              <span>{lang === 'hi' ? 'सप्लायर डेस्क खोलें' : 'Go to Supplier Desk'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onNavigateOrders}
                className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
              >
                <span>{lang === 'hi' ? 'मेरे ऑर्डर अनुरोध देखें' : 'View My Order Requests'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onNavigateMarketplace}
                className="px-6 py-3 border border-slate-300 hover:border-slate-900 text-slate-900 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
              >
                <span>{lang === 'hi' ? 'मार्केटप्लेस देखें' : 'Browse Marketplace'}</span>
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default ProfileView;
