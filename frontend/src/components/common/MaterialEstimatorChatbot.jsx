import React, { useState, useMemo } from 'react';
import {
  Calculator,
  X,
  RotateCcw,
  Layers,
  ArrowRight,
  CheckCircle2,
  Copy,
  Info,
  ChevronDown,
  ChevronUp,
  HardHat,
  Truck,
  Home,
  Boxes,
  Paintbrush,
  SlidersHorizontal,
  Hourglass,
  CircleDot,
  Split,
  Building,
} from 'lucide-react';
import {
  calculateMaterialEstimation,
  ESTIMATOR_TRANSLATIONS,
} from '../../utils/estimatorFormulas';

// Semantic icon map for civil project types
const PROJECT_ICONS = {
  home: Home,
  layers: Layers,
  wall: Boxes,
  plaster: Paintbrush,
};

export const MaterialEstimatorChatbot = ({
  isOpen,
  onToggle,
  onSelectMaterialFilter,
  onRequestRfq,
}) => {
  // Language State: 'hi' (Hindi), 'hinglish' (Hinglish/CG), 'en' (English)
  const [lang, setLang] = useState('hi');
  const t = ESTIMATOR_TRANSLATIONS[lang] || ESTIMATOR_TRANSLATIONS.en;

  // Wizard Flow State
  const [step, setStep] = useState(1);
  const [projectType, setProjectType] = useState('fullHouse');
  const [areaSqFt, setAreaSqFt] = useState(1200);
  const [lengthFt, setLengthFt] = useState(30);
  const [widthFt, setWidthFt] = useState(40);
  const [isCustomDimensions, setIsCustomDimensions] = useState(false);
  const [floors, setFloors] = useState(1);
  const [subOption, setSubOption] = useState('standard');
  const [showFormulaDetails, setShowFormulaDetails] = useState(false);
  const [copied, setCopied] = useState(false);

  // Common Standard Plot Presets in Central India / Chhattisgarh
  const PRESET_PLOTS = [
    { label: '800 sq.ft (20 × 40)', length: 20, width: 40, area: 800 },
    { label: '1,000 sq.ft (25 × 40)', length: 25, width: 40, area: 1000 },
    { label: '1,200 sq.ft (30 × 40)', length: 30, width: 40, area: 1200 },
    { label: '1,500 sq.ft (30 × 50)', length: 30, width: 50, area: 1500 },
    { label: '2,000 sq.ft (40 × 50)', length: 40, width: 50, area: 2000 },
  ];

  // Calculate BOQ when on step 4 or live
  const boqResult = useMemo(() => {
    return calculateMaterialEstimation({
      projectType,
      areaSqFt,
      floors,
      subOption,
    });
  }, [projectType, areaSqFt, floors, subOption]);

  const handleSelectPreset = (preset) => {
    setLengthFt(preset.length);
    setWidthFt(preset.width);
    setAreaSqFt(preset.area);
    setIsCustomDimensions(false);
  };

  const handleLengthChange = (val) => {
    const l = Number(val) || 0;
    setLengthFt(l);
    setAreaSqFt(l * widthFt);
  };

  const handleWidthChange = (val) => {
    const w = Number(val) || 0;
    setWidthFt(w);
    setAreaSqFt(lengthFt * w);
  };

  const handleDirectAreaChange = (val) => {
    const a = Number(val) || 0;
    setAreaSqFt(a);
  };

  const handleReset = () => {
    setStep(1);
    setProjectType('fullHouse');
    setAreaSqFt(1200);
    setLengthFt(30);
    setWidthFt(40);
    setFloors(1);
    setSubOption('standard');
    setShowFormulaDetails(false);
    setCopied(false);
  };

  const handleCopySummary = () => {
    if (!boqResult) return;
    const { breakdown, totalEstimatedCost, totalArea, costInLakhs } = boqResult;
    const textToCopy = `STRUCT//CG Civil Material Estimation
====================================
Project: ${t.projects[projectType]?.label || projectType}
Built-up Area: ${totalArea} sq.ft (${floors > 1 ? `${floors} Floors` : 'Single Floor'})

REQUIRED MATERIALS (IS 456 Thumb Rule):
- Cement: ${breakdown.cement.displayQuantity} (~₹${breakdown.cement.cost.toLocaleString('en-IN')})
- Steel / TMT: ${breakdown.steel.displayQuantity} (~₹${breakdown.steel.cost.toLocaleString('en-IN')})
- Sand / Reti: ${breakdown.sand.displayQuantity} (~₹${breakdown.sand.cost.toLocaleString('en-IN')})
- Aggregate / Gitti: ${breakdown.aggregate.displayQuantity} (~₹${breakdown.aggregate.cost.toLocaleString('en-IN')})
${breakdown.bricks.rawQuantity > 0 ? `- Bricks: ${breakdown.bricks.displayQuantity} pcs (~₹${breakdown.bricks.cost.toLocaleString('en-IN')})\n` : ''}
Total Estimated Material Budget: ₹${totalEstimatedCost.toLocaleString('en-IN')} (approx ₹${costInLakhs} Lakhs)
Formula Standard: CPWD / IS 456:2000 Benchmark
Estimated via contractavi // STRUCT Chhattisgarh Procurement Exchange`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleFindSuppliers = (materialCategory) => {
    if (onSelectMaterialFilter) {
      onSelectMaterialFilter(materialCategory || 'All');
    }
    if (onToggle) {
      onToggle(false);
    }
  };

  const handleDispatchRfq = () => {
    if (onRequestRfq && boqResult) {
      const primaryMaterial = projectType === 'slabCasting' ? 'Steel/Saria' : 'Cement';
      const quantity = primaryMaterial === 'Cement' 
        ? boqResult.breakdown.cement.rawQuantity 
        : Math.round(boqResult.breakdown.steel.rawQuantityKg);

      onRequestRfq({
        materialType: primaryMaterial,
        quantity: quantity || 100,
        projectNotes: `Estimated for ${t.projects[projectType]?.label} (${boqResult.totalArea} sq.ft, ${boqResult.breakdown.cement.rawQuantity} Bags Cement, ${boqResult.breakdown.steel.rawQuantityTonnes} MT Steel).`,
      });
    }
  };

  return (
    <>
      {/* FLOATING TRIGGER BUTTON (Anti-AI Clean Industrial Style) */}
      {!isOpen && (
        <button
          onClick={() => onToggle(true)}
          className="fixed bottom-3 right-3 sm:bottom-7 sm:right-7 z-40 bg-charcoal hover:bg-raw-umber text-[#F9F8F6] px-3 py-2 sm:px-4 sm:py-3 rounded border border-cement-dark shadow-modal flex items-center gap-2.5 sm:gap-3 transition-colors active:scale-95 max-w-[calc(100vw-24px)]"
          title="Open Civil Construction Material Estimator"
          aria-label="Open Civil Construction Material Estimator"
        >
          <div className="relative flex items-center justify-center">
            <div className="w-7 h-7 rounded bg-raw-umber flex items-center justify-center text-white">
              <Calculator className="w-4 h-4" />
            </div>
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-verified-green rounded-full ring-1 ring-charcoal" />
          </div>
          <div className="text-left font-mono">
            <div className="text-[10px] text-raw-umber-light uppercase font-bold tracking-widest flex items-center gap-1">
              <span>CIVIL ESTIMATOR</span>
              <span>•</span>
              <span className="text-white/80">IS 456</span>
            </div>
            <div className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
              <span>सामग्री कैलकुलेटर</span>
              <span className="text-white/40">/</span>
              <span className="text-white/80 font-normal">Material Bot</span>
            </div>
          </div>
        </button>
      )}

      {/* CHATBOT DRAWER / MODAL (Semantic Dialog with Industrial Design) */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="estimator-dialog-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-charcoal/60 backdrop-blur-[2px]"
        >
          <div className="relative w-full sm:max-w-xl md:max-w-2xl bg-white border border-cement rounded-t-lg sm:rounded-lg shadow-modal overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh] text-charcoal animate-scale-fade-in">
            
            {/* 1. HEADER & LANGUAGE TOGGLE */}
            <header className="bg-[#FDFBF7] border-b border-cement px-4 sm:px-5 py-3 flex items-center justify-between gap-2 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-charcoal text-white flex items-center justify-center flex-shrink-0">
                  <HardHat className="w-4 h-4 text-raw-umber-light" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-mono font-bold bg-[#F2EFE9] text-raw-umber px-1.5 py-0.5 rounded uppercase tracking-wider">
                      {t.badge}
                    </span>
                    <span className="text-[9px] font-mono text-charcoal-muted">IS 456 / CPWD</span>
                  </div>
                  <h2
                    id="estimator-dialog-title"
                    className="font-headline font-bold text-base text-charcoal leading-tight"
                  >
                    {t.title}
                  </h2>
                </div>
              </div>

              {/* Language Switcher & Close */}
              <div className="flex items-center gap-2">
                <nav
                  aria-label="Language selection"
                  className="flex items-center bg-[#F2EFE9] p-0.5 rounded border border-cement text-[11px] font-mono"
                >
                  <button
                    onClick={() => setLang('hi')}
                    className={`px-2 py-0.5 rounded transition-all ${
                      lang === 'hi'
                        ? 'bg-charcoal text-white font-bold'
                        : 'text-charcoal-muted hover:text-charcoal'
                    }`}
                  >
                    हिन्दी
                  </button>
                  <button
                    onClick={() => setLang('hinglish')}
                    className={`px-2 py-0.5 rounded transition-all ${
                      lang === 'hinglish'
                        ? 'bg-charcoal text-white font-bold'
                        : 'text-charcoal-muted hover:text-charcoal'
                    }`}
                  >
                    Hinglish
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`px-2 py-0.5 rounded transition-all ${
                      lang === 'en'
                        ? 'bg-charcoal text-white font-bold'
                        : 'text-charcoal-muted hover:text-charcoal'
                    }`}
                  >
                    EN
                  </button>
                </nav>

                <button
                  onClick={() => onToggle(false)}
                  className="p-1.5 rounded border border-cement text-charcoal-muted hover:text-charcoal hover:bg-[#F2EFE9] transition-colors"
                  title="Close Assistant"
                  aria-label="Close Assistant"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* 2. CHAT SCROLL AREA */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-bg-base font-body text-xs sm:text-sm">
              
              {/* Intro Bot Bubble */}
              <article className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded bg-raw-umber text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                  <HardHat className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white border border-cement rounded p-3 max-w-[90%] text-charcoal space-y-1">
                  <p className="font-medium text-xs leading-relaxed text-charcoal">
                    {t.chatWelcome}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-charcoal-muted pt-1 border-t border-[#F2EFE9]">
                    <span>📍 Chhattisgarh Regional Standards</span>
                    <span>•</span>
                    <span>No AI Hallucination</span>
                  </div>
                </div>
              </article>

              {/* STEP 1: Project Type Selection */}
              <fieldset className="border-0 p-0 m-0 space-y-2 pt-1">
                <legend className="flex items-center justify-between w-full text-xs font-mono font-bold text-charcoal-muted uppercase">
                  <span>{t.step1Title}</span>
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-raw-umber hover:underline text-[11px] flex items-center gap-0.5"
                    >
                      <RotateCcw className="w-3 h-3" /> Edit
                    </button>
                  )}
                </legend>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.entries(t.projects).map(([key, item]) => {
                    const isSelected = projectType === key;
                    const IconComponent = PROJECT_ICONS[item.icon] || Home;

                    return (
                      <button
                        type="button"
                        key={key}
                        onClick={() => {
                          setProjectType(key);
                          if (step === 1) setStep(2);
                        }}
                        className={`text-left p-3 rounded border transition-all flex items-start gap-2.5 ${
                          isSelected
                            ? 'bg-white border-charcoal ring-1 ring-charcoal'
                            : 'bg-white/80 border-cement hover:border-raw-umber hover:bg-white'
                        }`}
                      >
                        <div className="p-1.5 bg-[#F2EFE9] border border-cement rounded text-charcoal flex-shrink-0 mt-0.5">
                          <IconComponent className="w-4 h-4 text-raw-umber" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-headline font-bold text-xs sm:text-sm text-charcoal flex items-center justify-between">
                            <span>{item.label}</span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-verified-green" />}
                          </div>
                          <p className="text-[11px] text-charcoal-muted leading-tight mt-0.5 font-sans">
                            {item.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* STEP 2: Area / Dimensions Selection (Visible if step >= 2) */}
              {step >= 2 && (
                <fieldset className="border-0 p-0 m-0 space-y-3 pt-2 border-t border-cement">
                  <legend className="flex items-center justify-between w-full text-xs font-mono font-bold text-charcoal-muted uppercase">
                    <span>{t.step2Title}</span>
                    {step > 2 && (
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-raw-umber hover:underline text-[11px] flex items-center gap-0.5"
                      >
                        <RotateCcw className="w-3 h-3" /> Edit
                      </button>
                    )}
                  </legend>

                  {/* Preset Buttons */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono text-charcoal-muted font-semibold">
                      {t.quickPresets}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_PLOTS.map((preset) => {
                        const isPresetActive = !isCustomDimensions && areaSqFt === preset.area;
                        return (
                          <button
                            type="button"
                            key={preset.area}
                            onClick={() => handleSelectPreset(preset)}
                            className={`px-2.5 py-1 rounded text-xs font-mono border transition-all ${
                              isPresetActive
                                ? 'bg-charcoal text-white border-charcoal font-bold'
                                : 'bg-white text-charcoal border-cement hover:border-raw-umber hover:bg-[#F2EFE9]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => setIsCustomDimensions(true)}
                        className={`px-2.5 py-1 rounded text-xs font-mono border inline-flex items-center gap-1 transition-all ${
                          isCustomDimensions
                            ? 'bg-charcoal text-white border-charcoal font-bold'
                            : 'bg-white text-raw-umber border-cement hover:border-raw-umber'
                        }`}
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        <span>Custom</span>
                      </button>
                    </div>
                  </div>

                  {/* Dimension Inputs */}
                  <div className="p-3 bg-white border border-cement rounded space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end">
                      <div>
                        <label className="block text-[10px] font-mono text-charcoal-muted uppercase font-bold mb-1">
                          {t.lengthLabel}
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={lengthFt}
                          onChange={(e) => {
                            setIsCustomDimensions(true);
                            handleLengthChange(e.target.value);
                          }}
                          className="w-full px-2.5 py-1.5 border border-cement rounded bg-white font-mono text-xs focus:outline-none focus:border-charcoal"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-charcoal-muted uppercase font-bold mb-1">
                          {t.widthLabel}
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={widthFt}
                          onChange={(e) => {
                            setIsCustomDimensions(true);
                            handleWidthChange(e.target.value);
                          }}
                          className="w-full px-2.5 py-1.5 border border-cement rounded bg-white font-mono text-xs focus:outline-none focus:border-charcoal"
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[10px] font-mono text-charcoal-muted uppercase font-bold mb-1">
                          {t.totalAreaLabel}
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="10"
                            value={areaSqFt}
                            onChange={(e) => {
                              setIsCustomDimensions(true);
                              handleDirectAreaChange(e.target.value);
                            }}
                            className="w-full px-2.5 py-1.5 border border-cement rounded bg-[#FDFBF7] font-mono text-xs font-bold text-charcoal focus:outline-none focus:border-charcoal"
                          />
                          <span className="absolute right-2 top-1.5 text-[10px] font-mono text-charcoal-muted">
                            sq.ft
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-charcoal-muted pt-1">
                      <span>Calculated Area: <strong className="text-charcoal">{areaSqFt} sq.ft</strong></span>
                      {step === 2 && (
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="px-3 py-1 bg-charcoal hover:bg-raw-umber text-white rounded font-bold font-mono text-xs inline-flex items-center gap-1 transition-colors"
                        >
                          <span>{t.continueBtn}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </fieldset>
              )}

              {/* STEP 3: Specific Specs & Floors (Visible if step >= 3) */}
              {step >= 3 && (
                <fieldset className="border-0 p-0 m-0 space-y-3 pt-2 border-t border-cement">
                  <legend className="flex items-center justify-between w-full text-xs font-mono font-bold text-charcoal-muted uppercase">
                    <span>{t.step3Title}</span>
                  </legend>

                  {/* Sub-options conditional on project type */}
                  {projectType === 'fullHouse' && (
                    <div className="p-3 bg-white border border-cement rounded space-y-2">
                      <label className="block text-xs font-mono text-charcoal font-semibold">
                        {t.floorsQuestion}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {t.floorsOptions.map((opt) => (
                          <button
                            type="button"
                            key={opt.id}
                            onClick={() => setFloors(opt.id)}
                            className={`p-2 rounded border text-left font-mono text-xs transition-all ${
                              floors === opt.id
                                ? 'bg-charcoal text-white border-charcoal font-bold'
                                : 'bg-[#FDFBF7] text-charcoal border-cement hover:border-raw-umber'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {projectType === 'brickwork' && (
                    <div className="p-3 bg-white border border-cement rounded space-y-2">
                      <label className="block text-xs font-mono text-charcoal font-semibold">
                        {t.wallThicknessQuestion}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {t.wallOptions.map((opt) => (
                          <button
                            type="button"
                            key={opt.id}
                            onClick={() => setSubOption(opt.id)}
                            className={`p-2 rounded border text-left font-mono text-xs transition-all ${
                              subOption === opt.id || (subOption === 'standard' && opt.id === '9inch')
                                ? 'bg-charcoal text-white border-charcoal font-bold'
                                : 'bg-[#FDFBF7] text-charcoal border-cement hover:border-raw-umber'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {projectType === 'plaster' && (
                    <div className="p-3 bg-white border border-cement rounded space-y-2">
                      <label className="block text-xs font-mono text-charcoal font-semibold">
                        {t.plasterTypeQuestion}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {t.plasterOptions.map((opt) => (
                          <button
                            type="button"
                            key={opt.id}
                            onClick={() => setSubOption(opt.id)}
                            className={`p-2 rounded border text-left font-mono text-xs transition-all ${
                              subOption === opt.id || (subOption === 'standard' && opt.id === 'internal')
                                ? 'bg-charcoal text-white border-charcoal font-bold'
                                : 'bg-[#FDFBF7] text-charcoal border-cement hover:border-raw-umber'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {projectType === 'slabCasting' && (
                    <div className="p-3 bg-[#FDFBF7] border border-cement rounded text-xs font-mono text-charcoal-muted space-y-1">
                      <div className="font-bold text-charcoal flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-raw-umber" />
                        <span>M20 Grade RCC Roof Slab (Standard 5" Depth)</span>
                      </div>
                      <p className="text-[11px]">
                        Calculation includes concrete slab matrix (1:1.5:3 cement-sand-aggregate) and integrated beam reinforcement steel bars.
                      </p>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="px-4 py-2 bg-charcoal hover:bg-raw-umber text-white rounded font-bold font-mono text-xs inline-flex items-center gap-2 transition-all"
                      >
                        <Calculator className="w-4 h-4" />
                        <span>{t.resultTitle}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </fieldset>
              )}

              {/* STEP 4: DETAILED BOQ & TRANSPARENT FORMULAS */}
              {step >= 4 && boqResult && (
                <article
                  aria-label="Official Bill of Quantities Estimation"
                  className="space-y-3 pt-3 border-t border-cement"
                >
                  <div className="bg-white border border-cement p-4 rounded shadow-card space-y-3">
                    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-cement">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-raw-umber uppercase tracking-wider block">
                          OFFICIAL BOQ ESTIMATION
                        </span>
                        <h3 className="font-headline font-bold text-base sm:text-lg text-charcoal">
                          {t.resultTitle}
                        </h3>
                        <p className="text-[11px] text-charcoal-muted font-mono">
                          {t.projects[projectType]?.label} • Total Built-up: <strong className="text-charcoal">{boqResult.totalArea} sq.ft</strong>
                        </p>
                      </div>

                      <div className="bg-[#F7F2EB] border border-[#B48A63]/40 p-2.5 rounded text-right sm:text-right">
                        <span className="text-[10px] font-mono text-raw-umber block uppercase font-bold">
                          {t.totalBudget}
                        </span>
                        <output className="font-headline font-extrabold text-lg sm:text-xl text-charcoal block">
                          ₹{boqResult.totalEstimatedCost.toLocaleString('en-IN')}
                        </output>
                        <span className="text-[10px] font-mono text-charcoal-muted block">
                          (~₹{boqResult.costInLakhs} Lakhs • ₹{boqResult.ratePerSqFt}/sq.ft)
                        </span>
                      </div>
                    </header>

                    {/* Material Quantities Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      
                      {/* Cement */}
                      <div className="p-3 bg-[#FDFBF7] border border-cement rounded flex items-center justify-between">
                        <div>
                          <span className="text-[11px] font-mono text-charcoal-muted flex items-center gap-1.5">
                            <Boxes className="w-3.5 h-3.5 text-raw-umber" />
                            <span>{t.materials.cement}</span>
                          </span>
                          <span className="font-headline font-bold text-sm sm:text-base text-charcoal block mt-0.5">
                            {boqResult.breakdown.cement.displayQuantity} <span className="text-xs font-normal text-charcoal-muted">Bags</span>
                          </span>
                          <span className="text-[10px] font-mono text-charcoal-muted block">
                            ({boqResult.breakdown.cement.weightKg.toLocaleString('en-IN')} kg • 50kg bags)
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-mono font-bold text-charcoal block">
                            ₹{boqResult.breakdown.cement.cost.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFindSuppliers('Cement')}
                            className="text-[10px] font-mono text-raw-umber hover:underline font-bold"
                          >
                            Find Cement →
                          </button>
                        </div>
                      </div>

                      {/* Steel / Saria */}
                      <div className="p-3 bg-[#FDFBF7] border border-cement rounded flex items-center justify-between">
                        <div>
                          <span className="text-[11px] font-mono text-charcoal-muted flex items-center gap-1.5">
                            <Split className="w-3.5 h-3.5 text-raw-umber" />
                            <span>{t.materials.steel}</span>
                          </span>
                          <span className="font-headline font-bold text-sm sm:text-base text-charcoal block mt-0.5">
                            {boqResult.breakdown.steel.displayQuantity}
                          </span>
                          <span className="text-[10px] font-mono text-charcoal-muted block">
                            (Bhilai/Raipur Fe-550D)
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-mono font-bold text-charcoal block">
                            ₹{boqResult.breakdown.steel.cost.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFindSuppliers('Steel/Saria')}
                            className="text-[10px] font-mono text-raw-umber hover:underline font-bold"
                          >
                            Find Saria →
                          </button>
                        </div>
                      </div>

                      {/* Sand / Reti */}
                      <div className="p-3 bg-[#FDFBF7] border border-cement rounded flex items-center justify-between">
                        <div>
                          <span className="text-[11px] font-mono text-charcoal-muted flex items-center gap-1.5">
                            <Hourglass className="w-3.5 h-3.5 text-raw-umber" />
                            <span>{t.materials.sand}</span>
                          </span>
                          <span className="font-headline font-bold text-sm sm:text-base text-charcoal block mt-0.5">
                            {boqResult.breakdown.sand.displayQuantity}
                          </span>
                          <span className="text-[10px] font-mono text-charcoal-muted block">
                            (1 Brass = 100 cu.ft)
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-mono font-bold text-charcoal block">
                            ₹{boqResult.breakdown.sand.cost.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFindSuppliers('Sand')}
                            className="text-[10px] font-mono text-raw-umber hover:underline font-bold"
                          >
                            Find Sand →
                          </button>
                        </div>
                      </div>

                      {/* Aggregate / Gitti */}
                      <div className="p-3 bg-[#FDFBF7] border border-cement rounded flex items-center justify-between">
                        <div>
                          <span className="text-[11px] font-mono text-charcoal-muted flex items-center gap-1.5">
                            <CircleDot className="w-3.5 h-3.5 text-raw-umber" />
                            <span>{t.materials.aggregate}</span>
                          </span>
                          <span className="font-headline font-bold text-sm sm:text-base text-charcoal block mt-0.5">
                            {boqResult.breakdown.aggregate.displayQuantity}
                          </span>
                          <span className="text-[10px] font-mono text-charcoal-muted block">
                            (Blue Granite Crushed)
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-mono font-bold text-charcoal block">
                            ₹{boqResult.breakdown.aggregate.cost.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFindSuppliers('Aggregate')}
                            className="text-[10px] font-mono text-raw-umber hover:underline font-bold"
                          >
                            Find Gitti →
                          </button>
                        </div>
                      </div>

                      {/* Bricks (If applicable) */}
                      {boqResult.breakdown.bricks.rawQuantity > 0 && (
                        <div className="p-3 bg-[#FDFBF7] border border-cement rounded flex items-center justify-between sm:col-span-2">
                          <div>
                            <span className="text-[11px] font-mono text-charcoal-muted flex items-center gap-1.5">
                              <Boxes className="w-3.5 h-3.5 text-raw-umber" />
                              <span>{t.materials.bricks}</span>
                            </span>
                            <span className="font-headline font-bold text-sm sm:text-base text-charcoal block mt-0.5">
                              {boqResult.breakdown.bricks.displayQuantity} <span className="text-xs font-normal text-charcoal-muted">Pieces</span>
                            </span>
                            <span className="text-[10px] font-mono text-charcoal-muted block">
                              (Standard Burnt Red Clay / Fly-Ash)
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-mono font-bold text-charcoal block">
                              ₹{boqResult.breakdown.bricks.cost.toLocaleString('en-IN')}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleFindSuppliers('Bricks')}
                              className="text-[10px] font-mono text-raw-umber hover:underline font-bold"
                            >
                              Find Bricks →
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* TRANSPARENT CIVIL FORMULA ACCORDION */}
                    <div className="pt-2 border-t border-cement">
                      <button
                        type="button"
                        onClick={() => setShowFormulaDetails(!showFormulaDetails)}
                        className="w-full py-2 px-3 bg-[#F2EFE9] hover:bg-[#EAE6DE] rounded text-charcoal font-mono text-xs flex items-center justify-between transition-colors"
                      >
                        <span className="font-bold flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-raw-umber" />
                          <span>{t.formulaHeader}</span>
                        </span>
                        {showFormulaDetails ? (
                          <ChevronUp className="w-4 h-4 text-charcoal-muted" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-charcoal-muted" />
                        )}
                      </button>

                      {showFormulaDetails && (
                        <div className="mt-2 p-3 bg-[#FAF8F5] border border-cement rounded font-mono text-[11px] space-y-2 text-charcoal">
                          <div className="text-raw-umber font-bold uppercase text-[10px]">
                            Standards: IS 456:2000 & CPWD Specifications
                          </div>
                          <ul className="space-y-1.5 text-charcoal-soft">
                            <li>• <strong>Cement Formula:</strong> {boqResult.breakdown.cement.formula}</li>
                            <li>• <strong>Steel (TMT) Formula:</strong> {boqResult.breakdown.steel.formula}</li>
                            <li>• <strong>Sand (Reti) Formula:</strong> {boqResult.breakdown.sand.formula}</li>
                            <li>• <strong>Aggregate (Gitti) Formula:</strong> {boqResult.breakdown.aggregate.formula}</li>
                            {boqResult.breakdown.bricks.rawQuantity > 0 && (
                              <li>• <strong>Bricks Formula:</strong> {boqResult.breakdown.bricks.formula}</li>
                            )}
                          </ul>
                          <p className="text-[10px] text-charcoal-muted pt-1 border-t border-cement">
                            {t.civilNote}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="px-3 py-2 bg-white border border-cement hover:bg-[#F2EFE9] text-charcoal font-mono text-xs font-semibold rounded flex items-center justify-center gap-1.5 transition-colors"
                      >
                        {copied ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-verified-green" />
                            <span className="text-verified-green">{t.copiedText}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t.copyEstimateBtn}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFindSuppliers('All')}
                        className="px-4 py-2 bg-charcoal hover:bg-raw-umber text-white font-mono text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-colors flex-1"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>{t.findSuppliersBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDispatchRfq}
                        className="px-3.5 py-2 bg-raw-umber hover:bg-[#724820] text-white font-mono text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-colors"
                        title="Auto-fill RFQ"
                      >
                        <span>{t.requestRfqBtn}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Reset Button */}
                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="text-[11px] font-mono text-charcoal-muted hover:text-charcoal hover:underline inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{t.recalculateBtn}</span>
                      </button>
                    </div>
                  </div>
                </article>
              )}
            </div>

            {/* 3. FOOTER STATUS BAR */}
            <footer className="bg-[#FDFBF7] border-t border-cement px-4 py-2 flex items-center justify-between text-[11px] font-mono text-charcoal-muted flex-shrink-0">
              <span className="truncate">
                {lang === 'hi' ? 'छत्तीसगढ़ सिविल मानक' : lang === 'hinglish' ? 'Local CG Mandi Rates' : 'Chhattisgarh Civil Matrix'}
              </span>
              <span className="flex items-center gap-1 text-verified-green font-semibold flex-shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-verified-green"></span>
                Rule-based Math (Deterministic)
              </span>
            </footer>
          </div>
        </section>
      )}
    </>
  );
};

export default MaterialEstimatorChatbot;
