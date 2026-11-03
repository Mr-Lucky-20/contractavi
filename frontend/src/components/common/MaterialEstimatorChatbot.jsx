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
  FileSpreadsheet,
} from 'lucide-react';
import {
  calculateMaterialEstimation,
  ESTIMATOR_TRANSLATIONS,
} from '../../utils/estimatorFormulas';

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
  const [lang, setLang] = useState('hi');
  const t = ESTIMATOR_TRANSLATIONS[lang] || ESTIMATOR_TRANSLATIONS.en;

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

  const PRESET_PLOTS = [
    { label: '800 sq.ft (20 × 40)', length: 20, width: 40, area: 800 },
    { label: '1,000 sq.ft (25 × 40)', length: 25, width: 40, area: 1000 },
    { label: '1,200 sq.ft (30 × 40)', length: 30, width: 40, area: 1200 },
    { label: '1,500 sq.ft (30 × 50)', length: 30, width: 50, area: 1500 },
    { label: '2,000 sq.ft (40 × 50)', length: 40, width: 50, area: 2000 },
  ];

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
Estimated via STRUCT Chhattisgarh Procurement Exchange`;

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
      {/* Floating launcher with sharp anti-ai industrial styling */}
      {!isOpen && (
        <button
          onClick={() => onToggle(true)}
          className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-40 bg-[#18191B] hover:bg-[#C26E2D] text-[#FAF9F5] px-3 py-2 sm:px-4 sm:py-2.5 rounded-xs border border-[#D6D3CD] shadow-md flex items-center gap-2.5 transition-colors font-mono max-w-[calc(100vw-24px)]"
          title="Open Civil Construction Material Estimator"
          aria-label="Open Civil Construction Material Estimator"
        >
          <div className="w-6 h-6 rounded-xs bg-[#C26E2D] text-white flex items-center justify-center flex-shrink-0">
            <Calculator className="w-3.5 h-3.5" />
          </div>
          <div className="text-left font-mono">
            <div className="text-[9px] text-[#C26E2D] uppercase font-bold tracking-wider">
              IS 456 CIVIL ESTIMATOR
            </div>
            <div className="text-xs font-bold text-[#FAF9F5] flex items-center gap-1">
              <span>सामग्री कैलकुलेटर</span>
              <span className="text-[#8C8F94]">/</span>
              <span className="text-[#FAF9F5]">BOQ Planner</span>
            </div>
          </div>
        </button>
      )}

      {/* Estimator Modal Drawer */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="estimator-sheet-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#18191B]/60"
        >
          <div className="relative w-full sm:max-w-xl md:max-w-2xl bg-[#FFFFFF] border border-[#D6D3CD] rounded-t-sm sm:rounded-xs shadow-lg overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh] text-[#18191B]">
            
            {/* 1. Header */}
            <header className="bg-[#FAF9F5] border-b border-[#D6D3CD] px-4 py-3 flex items-center justify-between gap-2 flex-shrink-0 font-mono">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xs bg-[#18191B] text-[#FAF9F5] flex items-center justify-center flex-shrink-0">
                  <FileSpreadsheet className="w-4 h-4 text-[#C26E2D]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-bold bg-[#EAE7E0] text-[#18191B] px-1.5 py-0.2 rounded-xs uppercase tracking-wider">
                      CPWD & IS 456:2000
                    </span>
                    <span className="text-[9px] text-[#5C5E62]">Deterministic Math</span>
                  </div>
                  <h2
                    id="estimator-sheet-title"
                    className="font-headline font-bold text-sm sm:text-base text-[#18191B]"
                  >
                    Civil Material BOQ Calculation Sheet
                  </h2>
                </div>
              </div>

              {/* Language Switcher & Close */}
              <div className="flex items-center gap-2">
                <nav
                  aria-label="Language options"
                  className="flex items-center bg-[#FAF9F5] p-0.5 rounded-xs border border-[#D6D3CD] text-[10px] font-mono"
                >
                  <button
                    onClick={() => setLang('hi')}
                    className={`px-2 py-0.5 rounded-xs transition-colors ${
                      lang === 'hi'
                        ? 'bg-[#18191B] text-[#FAF9F5] font-bold'
                        : 'text-[#5C5E62] hover:text-[#18191B]'
                    }`}
                  >
                    हिन्दी
                  </button>
                  <button
                    onClick={() => setLang('hinglish')}
                    className={`px-2 py-0.5 rounded-xs transition-colors ${
                      lang === 'hinglish'
                        ? 'bg-[#18191B] text-[#FAF9F5] font-bold'
                        : 'text-[#5C5E62] hover:text-[#18191B]'
                    }`}
                  >
                    Hinglish
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`px-2 py-0.5 rounded-xs transition-colors ${
                      lang === 'en'
                        ? 'bg-[#18191B] text-[#FAF9F5] font-bold'
                        : 'text-[#5C5E62] hover:text-[#18191B]'
                    }`}
                  >
                    EN
                  </button>
                </nav>

                <button
                  type="button"
                  onClick={() => onToggle(false)}
                  className="p-1 rounded-xs border border-[#D6D3CD] text-[#5C5E62] hover:text-[#18191B] hover:bg-[#FAF9F5] transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* 2. Scrollable calculation workspace */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 font-mono text-xs">
              
              {/* Specification Context Strip */}
              <div className="p-2.5 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs flex items-center justify-between text-[11px] text-[#5C5E62]">
                <div className="flex items-center gap-2">
                  <HardHat className="w-4 h-4 text-[#C26E2D] flex-shrink-0" />
                  <span>Central India standard rates: Bhilai TMT Fe-550D, Raipur PPC Cement, Bilaspur Sand.</span>
                </div>
                <span className="font-bold text-[#18191B] hidden md:inline">CG Corridors</span>
              </div>

              {/* Step 1: Project Type */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs uppercase font-bold text-[#5C5E62]">
                  <span>Step 1: Select Structural Scope</span>
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-[#C26E2D] hover:underline text-[11px] flex items-center gap-1 font-semibold"
                    >
                      <RotateCcw className="w-3 h-3" /> Edit
                    </button>
                  )}
                </div>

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
                        className={`text-left p-3 rounded-xs border transition-colors flex items-start gap-2.5 ${
                          isSelected
                            ? 'bg-[#FAF9F5] border-[#18191B] ring-1 ring-[#18191B]'
                            : 'bg-[#FFFFFF] border-[#D6D3CD] hover:border-[#C26E2D]'
                        }`}
                      >
                        <div className="p-1.5 bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs text-[#C26E2D] flex-shrink-0 mt-0.5">
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-headline font-bold text-xs sm:text-sm text-[#18191B] flex items-center justify-between">
                            <span>{item.label}</span>
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7B45]" />}
                          </div>
                          <p className="text-[10px] text-[#5C5E62] mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Dimensions & Area */}
              {step >= 2 && (
                <div className="space-y-3 pt-3 border-t border-[#D6D3CD]">
                  <div className="flex items-center justify-between text-xs uppercase font-bold text-[#5C5E62]">
                    <span>Step 2: Plot Footprint & Dimensions</span>
                    {step > 2 && (
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-[#C26E2D] hover:underline text-[11px] flex items-center gap-1 font-semibold"
                      >
                        <RotateCcw className="w-3 h-3" /> Edit
                      </button>
                    )}
                  </div>

                  {/* Standard plot presets */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-[#5C5E62] font-semibold uppercase">
                      Standard Central India Plots:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_PLOTS.map((preset) => {
                        const isPresetActive = !isCustomDimensions && areaSqFt === preset.area;
                        return (
                          <button
                            type="button"
                            key={preset.area}
                            onClick={() => handleSelectPreset(preset)}
                            className={`px-2.5 py-1 rounded-xs text-xs border transition-colors ${
                              isPresetActive
                                ? 'bg-[#18191B] text-[#FAF9F5] border-[#18191B] font-bold'
                                : 'bg-[#FFFFFF] text-[#18191B] border-[#D6D3CD] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => setIsCustomDimensions(true)}
                        className={`px-2.5 py-1 rounded-xs text-xs border inline-flex items-center gap-1 transition-colors ${
                          isCustomDimensions
                            ? 'bg-[#18191B] text-[#FAF9F5] border-[#18191B] font-bold'
                            : 'bg-[#FFFFFF] text-[#C26E2D] border-[#D6D3CD] hover:border-[#C26E2D]'
                        }`}
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        <span>Custom Plot</span>
                      </button>
                    </div>
                  </div>

                  {/* Dimension inputs */}
                  <div className="p-3 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs space-y-2.5">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end">
                      <div>
                        <label className="block text-[10px] text-[#5C5E62] uppercase font-bold mb-1">
                          {t.lengthLabel} (ft)
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={lengthFt}
                          onChange={(e) => {
                            setIsCustomDimensions(true);
                            handleLengthChange(e.target.value);
                          }}
                          className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-xs focus:outline-none focus:border-[#18191B]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#5C5E62] uppercase font-bold mb-1">
                          {t.widthLabel} (ft)
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={widthFt}
                          onChange={(e) => {
                            setIsCustomDimensions(true);
                            handleWidthChange(e.target.value);
                          }}
                          className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] text-xs focus:outline-none focus:border-[#18191B]"
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[10px] text-[#5C5E62] uppercase font-bold mb-1">
                          Total Area (sq.ft)
                        </label>
                        <input
                          type="number"
                          min="10"
                          value={areaSqFt}
                          onChange={(e) => {
                            setIsCustomDimensions(true);
                            handleDirectAreaChange(e.target.value);
                          }}
                          className="w-full px-2.5 py-1.5 border border-[#D6D3CD] rounded-xs bg-[#FFFFFF] font-bold text-xs focus:outline-none focus:border-[#18191B]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span>Total Footprint: <strong className="text-[#18191B]">{areaSqFt} sq.ft</strong></span>
                      {step === 2 && (
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="px-3 py-1 bg-[#18191B] hover:bg-[#C26E2D] text-[#FAF9F5] rounded-xs font-bold text-xs inline-flex items-center gap-1 transition-colors"
                        >
                          <span>{t.continueBtn}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Floors & Structural Specs */}
              {step >= 3 && (
                <div className="space-y-3 pt-3 border-t border-[#D6D3CD]">
                  <div className="text-xs uppercase font-bold text-[#5C5E62]">
                    Step 3: Structural Specs & Floors
                  </div>

                  {projectType === 'fullHouse' && (
                    <div className="p-3 bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs space-y-2">
                      <label className="block text-xs font-bold text-[#18191B]">
                        {t.floorsQuestion}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {t.floorsOptions.map((opt) => (
                          <button
                            type="button"
                            key={opt.id}
                            onClick={() => setFloors(opt.id)}
                            className={`p-2 rounded-xs border text-left text-xs transition-colors ${
                              floors === opt.id
                                ? 'bg-[#18191B] text-[#FAF9F5] border-[#18191B] font-bold'
                                : 'bg-[#FAF9F5] text-[#18191B] border-[#D6D3CD] hover:border-[#C26E2D]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {projectType === 'brickwork' && (
                    <div className="p-3 bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs space-y-2">
                      <label className="block text-xs font-bold text-[#18191B]">
                        {t.wallThicknessQuestion}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {t.wallOptions.map((opt) => (
                          <button
                            type="button"
                            key={opt.id}
                            onClick={() => setSubOption(opt.id)}
                            className={`p-2 rounded-xs border text-left text-xs transition-colors ${
                              subOption === opt.id || (subOption === 'standard' && opt.id === '9inch')
                                ? 'bg-[#18191B] text-[#FAF9F5] border-[#18191B] font-bold'
                                : 'bg-[#FAF9F5] text-[#18191B] border-[#D6D3CD] hover:border-[#C26E2D]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {projectType === 'plaster' && (
                    <div className="p-3 bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs space-y-2">
                      <label className="block text-xs font-bold text-[#18191B]">
                        {t.plasterTypeQuestion}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {t.plasterOptions.map((opt) => (
                          <button
                            type="button"
                            key={opt.id}
                            onClick={() => setSubOption(opt.id)}
                            className={`p-2 rounded-xs border text-left text-xs transition-colors ${
                              subOption === opt.id || (subOption === 'standard' && opt.id === 'internal')
                                ? 'bg-[#18191B] text-[#FAF9F5] border-[#18191B] font-bold'
                                : 'bg-[#FAF9F5] text-[#18191B] border-[#D6D3CD] hover:border-[#C26E2D]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {projectType === 'slabCasting' && (
                    <div className="p-2.5 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs text-[11px] text-[#5C5E62] space-y-1">
                      <div className="font-bold text-[#18191B] flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-[#C26E2D]" />
                        <span>M20 Grade RCC Slab (5" thickness) with Beam Reinforcement</span>
                      </div>
                      <p>Matrix: 1:1.5:3 cement-sand-aggregate with Fe-550D primary bars.</p>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="px-4 py-2 bg-[#18191B] hover:bg-[#C26E2D] text-[#FAF9F5] rounded-xs font-bold text-xs inline-flex items-center gap-2 transition-colors"
                      >
                        <Calculator className="w-3.5 h-3.5" />
                        <span>Generate Bill of Quantities (BOQ)</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Complete Official BOQ Data Sheet */}
              {step >= 4 && boqResult && (
                <div className="space-y-3 pt-3 border-t border-[#D6D3CD]">
                  <div className="bg-[#FFFFFF] border border-[#D6D3CD] p-4 rounded-xs space-y-3 shadow-xs">
                    
                    {/* BOQ Header Summary */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#D6D3CD]">
                      <div>
                        <span className="text-[10px] font-bold text-[#C26E2D] uppercase tracking-wider block">
                          IS 456 BILL OF QUANTITIES
                        </span>
                        <h3 className="font-headline font-bold text-base text-[#18191B]">
                          Civil Material Estimation Summary
                        </h3>
                        <p className="text-[11px] text-[#5C5E62]">
                          {t.projects[projectType]?.label} • Total Built-up: <strong className="text-[#18191B]">{boqResult.totalArea} sq.ft</strong>
                        </p>
                      </div>

                      <div className="bg-[#FAF9F5] border border-[#D6D3CD] p-2.5 rounded-xs text-right">
                        <span className="text-[10px] text-[#5C5E62] block uppercase font-bold">
                          Est. Material Budget
                        </span>
                        <output className="font-headline font-extrabold text-lg text-[#18191B] block">
                          ₹{boqResult.totalEstimatedCost.toLocaleString('en-IN')}
                        </output>
                        <span className="text-[10px] text-[#5C5E62] block">
                          (~₹{boqResult.costInLakhs} Lakhs • ₹{boqResult.ratePerSqFt}/sq.ft)
                        </span>
                      </div>
                    </div>

                    {/* Material BOQ Table */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      
                      {/* Cement */}
                      <div className="p-2.5 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-[#5C5E62] flex items-center gap-1.5">
                            <Boxes className="w-3.5 h-3.5 text-[#C26E2D]" />
                            <span>Cement (50kg Bags)</span>
                          </span>
                          <span className="font-bold text-sm text-[#18191B] block mt-0.5">
                            {boqResult.breakdown.cement.displayQuantity} Bags
                          </span>
                          <span className="text-[10px] text-[#5C5E62] block">
                            ({boqResult.breakdown.cement.weightKg.toLocaleString('en-IN')} kg)
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-[#18191B] block">
                            ₹{boqResult.breakdown.cement.cost.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFindSuppliers('Cement')}
                            className="text-[10px] text-[#C26E2D] hover:underline font-bold"
                          >
                            Filter Yards →
                          </button>
                        </div>
                      </div>

                      {/* Steel / Saria */}
                      <div className="p-2.5 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-[#5C5E62] flex items-center gap-1.5">
                            <Split className="w-3.5 h-3.5 text-[#C26E2D]" />
                            <span>Steel / TMT (Fe-550D)</span>
                          </span>
                          <span className="font-bold text-sm text-[#18191B] block mt-0.5">
                            {boqResult.breakdown.steel.displayQuantity}
                          </span>
                          <span className="text-[10px] text-[#5C5E62] block">
                            (Bhilai Primary Grade)
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-[#18191B] block">
                            ₹{boqResult.breakdown.steel.cost.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFindSuppliers('Steel/Saria')}
                            className="text-[10px] text-[#C26E2D] hover:underline font-bold"
                          >
                            Filter Yards →
                          </button>
                        </div>
                      </div>

                      {/* Sand */}
                      <div className="p-2.5 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-[#5C5E62] flex items-center gap-1.5">
                            <Hourglass className="w-3.5 h-3.5 text-[#C26E2D]" />
                            <span>Sand / Reti (Zone-II)</span>
                          </span>
                          <span className="font-bold text-sm text-[#18191B] block mt-0.5">
                            {boqResult.breakdown.sand.displayQuantity}
                          </span>
                          <span className="text-[10px] text-[#5C5E62] block">
                            (1 Brass = 100 cu.ft)
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-[#18191B] block">
                            ₹{boqResult.breakdown.sand.cost.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFindSuppliers('Sand')}
                            className="text-[10px] text-[#C26E2D] hover:underline font-bold"
                          >
                            Filter Yards →
                          </button>
                        </div>
                      </div>

                      {/* Aggregate */}
                      <div className="p-2.5 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-[#5C5E62] flex items-center gap-1.5">
                            <CircleDot className="w-3.5 h-3.5 text-[#C26E2D]" />
                            <span>Blue Granite Gitti</span>
                          </span>
                          <span className="font-bold text-sm text-[#18191B] block mt-0.5">
                            {boqResult.breakdown.aggregate.displayQuantity}
                          </span>
                          <span className="text-[10px] text-[#5C5E62] block">
                            (Machine Crushed 20mm)
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-[#18191B] block">
                            ₹{boqResult.breakdown.aggregate.cost.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFindSuppliers('Aggregate')}
                            className="text-[10px] text-[#C26E2D] hover:underline font-bold"
                          >
                            Filter Yards →
                          </button>
                        </div>
                      </div>

                      {/* Bricks */}
                      {boqResult.breakdown.bricks.rawQuantity > 0 && (
                        <div className="p-2.5 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs flex items-center justify-between sm:col-span-2">
                          <div>
                            <span className="text-[11px] text-[#5C5E62] flex items-center gap-1.5">
                              <Boxes className="w-3.5 h-3.5 text-[#C26E2D]" />
                              <span>Modular Bricks / Blocks</span>
                            </span>
                            <span className="font-bold text-sm text-[#18191B] block mt-0.5">
                              {boqResult.breakdown.bricks.displayQuantity} pcs
                            </span>
                            <span className="text-[10px] text-[#5C5E62] block">
                              (Standard Fly-Ash / Clay)
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-[#18191B] block">
                              ₹{boqResult.breakdown.bricks.cost.toLocaleString('en-IN')}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleFindSuppliers('Bricks')}
                              className="text-[10px] text-[#C26E2D] hover:underline font-bold"
                            >
                              Filter Yards →
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Formula Transparency Accordion */}
                    <div className="pt-2 border-t border-[#D6D3CD]">
                      <button
                        type="button"
                        onClick={() => setShowFormulaDetails(!showFormulaDetails)}
                        className="w-full py-1.5 px-2 bg-[#FAF9F5] hover:bg-[#EAE7E0] rounded-xs text-[#18191B] text-xs flex items-center justify-between transition-colors"
                      >
                        <span className="font-bold flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-[#C26E2D]" />
                          <span>Civil Mathematical Formulas (IS 456 & CPWD)</span>
                        </span>
                        {showFormulaDetails ? (
                          <ChevronUp className="w-4 h-4 text-[#5C5E62]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#5C5E62]" />
                        )}
                      </button>

                      {showFormulaDetails && (
                        <div className="mt-2 p-3 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs text-[11px] space-y-1.5 text-[#18191B]">
                          <div>• <strong>Cement:</strong> {boqResult.breakdown.cement.formula}</div>
                          <div>• <strong>Steel (TMT):</strong> {boqResult.breakdown.steel.formula}</div>
                          <div>• <strong>Sand:</strong> {boqResult.breakdown.sand.formula}</div>
                          <div>• <strong>Aggregate:</strong> {boqResult.breakdown.aggregate.formula}</div>
                          {boqResult.breakdown.bricks.rawQuantity > 0 && (
                            <div>• <strong>Bricks:</strong> {boqResult.breakdown.bricks.formula}</div>
                          )}
                          <p className="text-[10px] text-[#5C5E62] pt-1 border-t border-[#D6D3CD]">
                            {t.civilNote}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Actions Strip */}
                    <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="px-3 py-2 bg-[#FFFFFF] border border-[#D6D3CD] hover:bg-[#FAF9F5] text-[#18191B] font-bold rounded-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        {copied ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7B45]" />
                            <span className="text-[#1E7B45]">{t.copiedText}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy BOQ Sheet</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFindSuppliers('All')}
                        className="px-4 py-2 bg-[#FAF9F5] hover:bg-[#EAE7E0] border border-[#D6D3CD] text-[#18191B] font-bold rounded-xs flex items-center justify-center gap-1.5 transition-colors flex-1"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Filter Local Yards</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDispatchRfq}
                        className="px-4 py-2 bg-[#18191B] hover:bg-[#C26E2D] text-[#FAF9F5] font-bold rounded-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <span>Dispatch RFQ</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="text-[11px] text-[#5C5E62] hover:text-[#18191B] hover:underline inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Recalculate with New Dimensions</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* 3. Footer */}
            <footer className="bg-[#FAF9F5] border-t border-[#D6D3CD] px-4 py-2 flex items-center justify-between text-[11px] font-mono text-[#5C5E62] flex-shrink-0">
              <span>Chhattisgarh Regional Civil Standards</span>
              <span className="flex items-center gap-1 text-[#1E7B45] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1E7B45]" />
                Rule-Based Mathematical Multipliers
              </span>
            </footer>

          </div>
        </section>
      )}
    </>
  );
};

export default MaterialEstimatorChatbot;
