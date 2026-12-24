import React from 'react';
import { X, ShieldCheck, Lock, MapPin, FileCheck, MessageCircle } from 'lucide-react';
import { useLang } from '../context/LangContext';

export const PrivacyPolicyModal = ({ isOpen, onClose }) => {
  const { lang } = useLang();

  if (!isOpen) return null;

  const sections = [
    {
      icon: Lock,
      title: lang === 'hi' ? '1. पासवर्ड एवं डेटा सुरक्षा (Encryption)' : '1. Account & Password Encryption',
      desc: lang === 'hi'
        ? 'आपके पासवर्ड को bcryptjs (10-राउंड सॉल्टेड हैशिंग) से सुरक्षित किया जाता है और कभी भी सादे टेक्स्ट में सेव नहीं किया जाता। सभी सत्र JWT (JSON Web Token) द्वारा सुरक्षित हैं।'
        : 'All user and shopkeeper passwords are encrypted using bcryptjs salted hashing and are never stored in plain text. Sessions are protected using signed JSON Web Tokens (JWT) and Zod input validation.',
    },
    {
      icon: MapPin,
      title: lang === 'hi' ? '2. लोकेशन और पिनकोड गोपनीयता' : '2. Location & Pincode Privacy',
      desc: lang === 'hi'
        ? 'आपकी साइट लोकेशन या पिनकोड का उपयोग केवल नजदीकी डिपो से दूरी (km) निकालने के लिए किया जाता है। हम आपकी लोकेशन किसी तीसरे पक्ष को नहीं बेचते।'
        : 'Your delivery site coordinates or pincode are used strictly to calculate Haversine distance to nearby building material yards. BUILDPLUS never sells or shares your location with third-party advertisers.',
    },
    {
      icon: FileCheck,
      title: lang === 'hi' ? '3. ऑर्डर और पूछताछ सुरक्षा' : '3. Order & Enquiry Data Protection',
      desc: lang === 'hi'
        ? 'जब आप कोई ऑर्डर या कोटेशन भेजते हैं, तो आपका नाम, फोन और साइट पता केवल उसी चुने हुए सप्लायर डिपो के साथ साझा किया जाता है।'
        : 'When you submit a Cart Order or RFQ enquiry, your contact number and delivery address are shared exclusively with the selected depot owner to fulfill your order—zero middlemen or spam.',
    },
    {
      icon: ShieldCheck,
      title: lang === 'hi' ? '4. शॉपकीपर डेटा और IDOR सुरक्षा' : '4. Shopkeeper Inventory & GST Safety',
      desc: lang === 'hi'
        ? 'प्रत्येक शॉपकीपर केवल अपनी ही इन्वेंटरी और ऑर्डर देख व अपडेट कर सकता है। सभी API एंडपॉइंट्स Rate-Limit और NoSQL/XSS सुरक्षा से लैस हैं।'
        : 'Strict role-based access control and IDOR scoping ensure each shopkeeper can only modify their own yard rates and orders. All APIs are protected with Helmet, Rate Limiting, and sanitization.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-7 text-slate-900 max-h-[90vh] overflow-y-auto space-y-5">
        
        <header className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-lg text-slate-950">
                {lang === 'hi' ? 'गोपनीयता नीति एवं डेटा सुरक्षा' : 'Privacy Policy & Data Security'}
              </h2>
              <span className="text-xs text-slate-500">
                BUILDPLUS Trust & Compliance • Updated 2026
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="p-3.5 bg-[#FDF3EF] border border-orange-200 text-xs text-slate-800 leading-relaxed">
          {lang === 'hi'
            ? 'BUILDPLUS पर आपकी सुरक्षा हमारी सर्वोच्च प्राथमिकता है। हमारा प्लेटफॉर्म सुरक्षित HTTPS, एन्क्रिप्टेड ऑथेंटिकेशन और पारदर्शी B2B नियमों का पालन करता है।'
            : 'Your security is our top priority. BUILDPLUS uses encrypted authentication, strict database isolation, and transparent B2B data practices so contractors and shopkeepers can trade safely.'}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <div key={idx} className="p-4 bg-[#FAF9F7] border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-xs text-slate-950">
                  <Icon className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>{sec.title}</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{sec.desc}</p>
              </div>
            );
          })}
        </div>

        <footer className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <a
            href="https://wa.me/919826100000?text=Hello%20BUILDPLUS%20Security%20%26%20Support%20Team"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-emerald-700 font-bold hover:underline"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{lang === 'hi' ? 'WhatsApp सहायता से संपर्क करें' : 'Contact Support on WhatsApp'}</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-wider text-xs"
          >
            {lang === 'hi' ? 'समझ गया / बंद करें' : 'I Understand'}
          </button>
        </footer>

      </div>
    </div>
  );
};

export default PrivacyPolicyModal;
