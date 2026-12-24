import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  QrCode,
  Copy,
  Check,
  Download,
  Share2,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useLang } from '../context/LangContext';

export const QrShareModal = ({
  isOpen,
  onClose,
  title = 'BUILDPLUS',
  subtitle = 'Construction Materials Marketplace',
  url = '',
  badgeText = 'OFFICIAL QR',
}) => {
  const { lang } = useLang();
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const targetUrl = url || (typeof window !== 'undefined' ? window.location.origin : 'https://buildplus.onrender.com');

  useEffect(() => {
    if (!isOpen) return;
    QRCode.toDataURL(targetUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((dataUrl) => setQrDataUrl(dataUrl))
      .catch((err) => console.error('QR generation failed:', err));
  }, [isOpen, targetUrl]);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Compose a crisp PhonePe-style branded PNG card (Header + Name + QR + Link underneath)
  const buildBrandedCardBlob = async () => {
    if (!qrDataUrl) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 940;
    const ctx = canvas.getContext('2d');

    // White background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top Deep Navy Header
    ctx.fillStyle = '#163A5F';
    ctx.fillRect(0, 0, canvas.width, 130);

    // Terracotta accent bar
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(0, 122, canvas.width, 8);

    // Brand Title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BUILDPLUS', canvas.width / 2, 62);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '18px sans-serif';
    ctx.fillText(badgeText, canvas.width / 2, 98);

    // Shop / Site Name
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(title.slice(0, 34), canvas.width / 2, 195);

    ctx.fillStyle = '#64748B';
    ctx.font = '18px sans-serif';
    ctx.fillText(subtitle.slice(0, 48), canvas.width / 2, 228);

    // QR Code Frame
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 3;
    ctx.strokeRect(160, 260, 400, 400);

    const qrImg = new Image();
    qrImg.src = qrDataUrl;
    await new Promise((resolve) => {
      qrImg.onload = resolve;
    });
    ctx.drawImage(qrImg, 180, 280, 360, 360);

    // "SCAN QR OR OPEN LINK" label
    ctx.fillStyle = '#EA580C';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('SCAN QR CODE OR OPEN LINK BELOW', canvas.width / 2, 715);

    // Link box at bottom (PhonePe style)
    ctx.fillStyle = '#FAF9F7';
    ctx.fillRect(48, 740, 624, 72);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48, 740, 624, 72);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(targetUrl.slice(0, 56), canvas.width / 2, 782);

    // Footer
    ctx.fillStyle = '#64748B';
    ctx.font = '15px sans-serif';
    ctx.fillText('Direct Construction Materials • Verified Depots • Zero Middleman', canvas.width / 2, 875);

    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  };

  const handleDownloadQr = async () => {
    const blob = await buildBrandedCardBlob();
    if (!blob) return;
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-qr.png`;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  const handleNativeShare = async () => {
    const shareText = `${title} (${subtitle})\nCheck live material rates & order directly on BUILDPLUS:\n${targetUrl}`;
    try {
      const blob = await buildBrandedCardBlob();
      if (navigator.share && blob) {
        const file = new File([blob], 'buildplus-qr.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${title} - BUILDPLUS QR`,
            text: shareText,
            url: targetUrl,
            files: [file],
          });
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({
          title: `${title} - BUILDPLUS`,
          text: shareText,
          url: targetUrl,
        });
        return;
      }
    } catch (err) {
      // Fallback to WhatsApp if cancelled/unsupported
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-900 max-h-[92vh] overflow-y-auto">
        
        {/* Top PhonePe-style Branded Banner */}
        <div className="bg-[#163A5F] text-white px-5 py-4 flex items-center justify-between border-b-4 border-orange-600">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-orange-600 flex items-center justify-center">
              <QrCode className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-extrabold text-sm tracking-tight uppercase">
                BUILD<span className="text-orange-400">PLUS</span> QR
              </div>
              <div className="text-[10px] text-slate-300 uppercase tracking-wider font-semibold">
                {badgeText}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* QR Card Body */}
        <div className="p-5 sm:p-6 text-center space-y-4">
          <div>
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase mb-1.5">
              <ShieldCheck className="w-3 h-3" />
              <span>{lang === 'hi' ? 'सत्यापित लिंक एवं QR' : 'Verified Scan & Share'}</span>
            </div>
            <h3 className="font-extrabold text-lg text-slate-950 leading-tight">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>

          {/* Scannable QR Image */}
          <div className="inline-block p-3 bg-white border-2 border-slate-200 shadow-xs">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code for ${title}`}
                className="w-48 h-48 sm:w-52 sm:h-52 object-contain mx-auto"
              />
            ) : (
              <div className="w-48 h-48 bg-slate-100 animate-pulse" />
            )}
          </div>

          <p className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
            {lang === 'hi' ? 'QR स्कैन करें या नीचे दिया लिंक शेयर करें' : 'Scan QR or Share Link Below'}
          </p>

          {/* Direct Link Box below QR (PhonePe style) */}
          <div className="flex items-center gap-2 p-2.5 bg-[#FAF9F7] border border-slate-300 text-left">
            <span className="flex-1 text-[11px] font-mono text-slate-800 truncate select-all">
              {targetUrl}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? (lang === 'hi' ? 'कॉपी हुआ' : 'Copied') : (lang === 'hi' ? 'कॉपी' : 'Copy')}</span>
            </button>
          </div>

          {/* Share & Download Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
            <button
              type="button"
              onClick={handleNativeShare}
              className="py-2.5 px-3 bg-orange-600 hover:bg-orange-700 text-white font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>{lang === 'hi' ? 'QR + लिंक शेयर करें' : 'Share QR & Link'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadQr}
              className="py-2.5 px-3 border border-slate-300 hover:border-slate-900 bg-white text-slate-900 font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'hi' ? 'QR डाउनलोड' : 'Download PNG'}</span>
            </button>
          </div>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${title} (${subtitle})\nView live material rates & order directly:\n${targetUrl}`)}`}
            target="_blank"
            rel="noreferrer"
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{lang === 'hi' ? 'WhatsApp पर QR लिंक भेजें' : 'Share Directly on WhatsApp'}</span>
          </a>
        </div>

      </div>
    </div>
  );
};

export default QrShareModal;
