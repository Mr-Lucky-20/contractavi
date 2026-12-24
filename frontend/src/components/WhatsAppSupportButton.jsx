import React, { useState } from 'react';
import { MessageCircle, X, Send, ShieldCheck } from 'lucide-react';
import { useLang } from '../context/LangContext';

const SUPPORT_WHATSAPP_NUMBER = '919826100000';

export const WhatsAppSupportButton = () => {
  const { lang } = useLang();
  const [isOpen, setIsOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');

  const quickTopics = [
    {
      label: lang === 'hi' ? 'आज के मंडी भाव (Steel / Cement)' : 'Check Today’s Steel & Cement Rates',
      msg: 'Hello BUILDPLUS Support, please share today’s spot rates for TMT Steel and Cement.',
    },
    {
      label: lang === 'hi' ? 'ऑर्डर या डिलीवरी सहायता' : 'Order / Delivery Assistance',
      msg: 'Hello BUILDPLUS Support, I need help tracking or adjusting my material order.',
    },
    {
      label: lang === 'hi' ? 'शॉपकीपर / डिपो रजिस्ट्रेशन' : 'Shopkeeper / Depot Onboarding Help',
      msg: 'Hello BUILDPLUS Support, I want to register my construction material depot on BUILDPLUS.',
    },
  ];

  const openWhatsAppUrl = (messageText) => {
    const url = `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      messageText || 'Hello BUILDPLUS Support, I need assistance.'
    )}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <div className="w-80 max-w-[calc(100vw-2.5rem)] bg-white border border-slate-200 shadow-2xl overflow-hidden text-xs">
          <div className="bg-emerald-600 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MessageCircle className="w-5 h-5 shrink-0" />
              <div>
                <div className="font-bold text-sm leading-tight">
                  {lang === 'hi' ? 'BUILDPLUS WhatsApp सहायता' : 'BUILDPLUS WhatsApp Support'}
                </div>
                <div className="text-[11px] text-emerald-100 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{lang === 'hi' ? 'डायरेक्ट सपोर्ट डेस्क' : 'Direct Support Desk'}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-emerald-700 text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 bg-[#FAF9F7]">
            <p className="text-[11px] text-slate-600 font-medium">
              {lang === 'hi'
                ? 'नीचे से विषय चुनें या सीधे WhatsApp पर संदेश भेजें:'
                : 'Select a topic or type your message to chat directly on WhatsApp:'}
            </p>

            <div className="space-y-1.5">
              {quickTopics.map((topic, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => openWhatsAppUrl(topic.msg)}
                  className="w-full text-left px-3 py-2 bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 text-slate-800 font-semibold transition-colors"
                >
                  {topic.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                openWhatsAppUrl(customMsg);
                setCustomMsg('');
              }}
              className="flex items-center gap-1.5 pt-1"
            >
              <input
                type="text"
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                placeholder={lang === 'hi' ? 'अपना संदेश लिखें...' : 'Type your message...'}
                className="flex-1 px-3 py-2 bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-emerald-600"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1"
                title="Send on WhatsApp"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg rounded-full transition-transform hover:scale-105"
        title="WhatsApp Support"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">
          {lang === 'hi' ? 'WhatsApp सहायता' : 'WhatsApp Support'}
        </span>
      </button>
    </div>
  );
};

export default WhatsAppSupportButton;
