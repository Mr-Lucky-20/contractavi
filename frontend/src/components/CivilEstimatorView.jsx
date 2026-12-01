import React, { useState, useMemo, useEffect } from 'react';
import {
  Calculator,
  RotateCcw,
  CheckCircle2,
  Copy,
  Info,
  ChevronDown,
  ChevronUp,
  HardHat,
  Home,
  Boxes,
  Paintbrush,
  SlidersHorizontal,
  Hourglass,
  CircleDot,
  Split,
  FileSpreadsheet,
  ArrowRight,
  Layers,
} from 'lucide-react';
import {
  calculateMaterialEstimation,
  ESTIMATOR_TRANSLATIONS,
} from '../utils/estimatorFormulas';
import { useLang } from '../context/LangContext';

const PROJECT_ICONS = {
  home: Home,
  layers: Layers,
  wall: Boxes,
  plaster: Paintbrush,
};

const PRESET_PLOTS = [
  { label: '800 sq.ft (20 × 40)', length: 20, width: 40, area: 800 },
  { label: '1,000 sq.ft (25 × 40)', length: 25, width: 40, area: 1000 },
  { label: '1,200 sq.ft (30 × 40)', length: 30, width: 40, area: 1200 },
  { label: '1,500 sq.ft (30 × 50)', length: 30, width: 50, area: 1500 },
  { label: '2,000 sq.ft (40 × 50)', length: 40, width: 50, area: 2000 },
];

export const CivilEstimatorView = ({ onSelectMaterialFilter, onRequestRfq }) => {
  const { lang: globalLang } = useLang();
  const [lang, setLang] = useState(globalLang || 'en');

  useEffect(() => {
    if (globalLang) {
      setLang(globalLang === 'hi' ? 'hi' : 'en');
    }
  }, [globalLang]);

  const t = ESTIMATOR_TRANSLATIONS[lang] || ESTIMATOR_TRANSLATIONS.en;

  const [projectType, setProjectType] = useState('fullHouse');
  const [areaSqFt, setAreaSqFt] = useState(1200);
  const [lengthFt, setLengthFt] = useState(30);
  const [widthFt, setWidthFt] = useState(40);
  const [isCustomDimensions, setIsCustomDimensions] = useState(false);
  const [floors, setFloors] = useState(1);
  const [subOption, setSubOption] = useState('standard');
  const [showFormulaDetails, setShowFormulaDetails] = useState(false);
  const [copied, setCopied] = useState(false);

  // Live BOQ Calculation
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
    const textToCopy = `BUILDPLUS Civil Material BOQ Estimation
====================================
Project: ${t.projects[projectType]?.label || projectType}
Built-up Footprint: ${totalArea} sq.ft (${floors > 1 ? `${floors} Floors` : 'Ground Floor Only'})

ESTIMATED MATERIAL REQUIREMENTS (IS 456 Thumb Rules):
- Cement: ${breakdown.cement.displayQuantity} (~₹${breakdown.cement.cost.toLocaleString('en-IN')})
- Steel (TMT Fe-550D): ${breakdown.steel.displayQuantity} (~₹${breakdown.steel.cost.toLocaleString('en-IN')})
- Sand (Reti Zone-II): ${breakdown.sand.displayQuantity} (~₹${breakdown.sand.cost.toLocaleString('en-IN')})
- Aggregate (Gitti 20mm): ${breakdown.aggregate.displayQuantity} (~₹${breakdown.aggregate.cost.toLocaleString('en-IN')})
${breakdown.bricks.rawQuantity > 0 ? `- Bricks: ${breakdown.bricks.displayQuantity} pcs (~₹${breakdown.bricks.cost.toLocaleString('en-IN')})\n` : ''}
Total Estimated Budget: ₹${totalEstimatedCost.toLocaleString('en-IN')} (approx ₹${costInLakhs} Lakhs)
Standards: CPWD & IS 456:2000 Technical Thumb Rules
Generated via BUILDPLUS Construction Marketplace`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      
      {/* Title & Introduction: Rich Industrial Banner with Cement Warehouse Background */}
      <div className="relative rounded-2xl overflow-hidden p-6 sm:p-8 border border-slate-300 shadow-sm bg-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-85"
          style={{ backgroundImage: "url('/materials-cement.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/50 backdrop-blur-[0.5px]" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-semibold">
                IS 456:2000 & CPWD
              </span>
              <span className="text-xs text-slate-600 font-medium">
                Civil Engineering Technical Formulas
              </span>
            </div>
            <h1 className="font-extrabold text-2xl sm:text-3xl text-slate-950 tracking-tight">
              {lang === 'hi' ? 'निर्माण सामग्री कैलकुलेटर' : 'Civil Material Estimator'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 mt-1 max-w-2xl leading-relaxed font-medium">
              {lang === 'hi'
                ? 'अपने साइट के लिए आवश्यक सीमेंट, सरिया (TMT), रेत, और गिट्टी की सटीक मात्रा का अनुमान लगाएं।'
                : 'Calculate exact cement bags, steel rebar tonnage, sand brass, and aggregate requirements for your project site.'}
            </p>
          </div>

          {/* Language & Reset */}
          <div className="flex items-center gap-2 self-start md:self-center">
            <div className="flex items-center bg-white p-1 rounded-xl border border-slate-300 text-xs font-semibold shadow-xs">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  lang === 'en' ? 'bg-orange-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  lang === 'hi' ? 'bg-orange-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => setLang('hinglish')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  lang === 'hinglish' ? 'bg-orange-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hinglish
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Reset Calculation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split: Input Parameters (Left) vs Output BOQ Sheet (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN (5 cols): Parameter Controls */}
        <div className="lg:col-span-5 space-y-5 bg-white border border-slate-200 rounded-xl p-5 shadow-subtle">
          
          {/* 1. Structural Scope */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
              1. Structural Scope
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.entries(t.projects).map(([key, item]) => {
                const isSelected = projectType === key;
                const Icon = PROJECT_ICONS[item.icon] || Home;

                return (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setProjectType(key)}
                    className={`p-3 rounded-lg border text-left transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-amber-50/50 border-amber-600 ring-1 ring-amber-600 shadow-xs'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isSelected ? 'text-amber-600' : 'text-slate-500'}`} />
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-slate-800">{item.label}</div>
                      <div className="text-[10px] text-slate-500 leading-tight mt-0.5">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Plot Footprint Presets & Inputs */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
                2. Plot Dimensions
              </label>
              <button
                type="button"
                onClick={() => setIsCustomDimensions(!isCustomDimensions)}
                className="text-amber-700 text-xs font-semibold hover:underline inline-flex items-center gap-1"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>{isCustomDimensions ? 'Use Presets' : 'Custom Dimensions'}</span>
              </button>
            </div>

            {/* Presets Grid */}
            {!isCustomDimensions ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {PRESET_PLOTS.map((preset) => (
                  <button
                    type="button"
                    key={preset.area}
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-2 rounded-lg border text-center transition-all text-xs font-mono font-semibold ${
                      areaSqFt === preset.area
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 border-slate-200 hover:bg-white text-slate-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            ) : (
              /* Custom Inputs */
              <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 font-mono text-xs">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">
                    Length (ft)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={lengthFt}
                    onChange={(e) => handleLengthChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-slate-900 font-bold focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">
                    Width (ft)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={widthFt}
                    onChange={(e) => handleWidthChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-slate-900 font-bold focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">
                    Total Sq.Ft
                  </label>
                  <input
                    type="number"
                    min="10"
                    value={areaSqFt}
                    onChange={(e) => handleDirectAreaChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-slate-900 font-bold focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. Floors / Thickness Conditional Sub-options */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            {projectType === 'fullHouse' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
                  3. Number of Floors
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {t.floorsOptions.map((opt) => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setFloors(opt.id)}
                      className={`py-2 px-2.5 rounded-lg border text-center text-xs font-semibold transition-all ${
                        floors === opt.id
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-50 border-slate-200 hover:bg-white text-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {projectType === 'brickwork' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
                  3. Wall Thickness Spec
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {t.wallOptions.map((opt) => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setSubOption(opt.id)}
                      className={`py-2 px-2.5 rounded-lg border text-center text-xs font-semibold transition-all ${
                        subOption === opt.id || (subOption === 'standard' && opt.id === '9inch')
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-50 border-slate-200 hover:bg-white text-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {projectType === 'plaster' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
                  3. Plaster Application
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {t.plasterOptions.map((opt) => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setSubOption(opt.id)}
                      className={`py-2 px-2.5 rounded-lg border text-center text-xs font-semibold transition-all ${
                        subOption === opt.id || (subOption === 'standard' && opt.id === 'internal')
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-50 border-slate-200 hover:bg-white text-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {projectType === 'slabCasting' && (
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-amber-600" />
                  <span>M20 Grade RCC Slab (5-inch thickness)</span>
                </div>
                <p className="text-[11px]">
                  Includes standard 1:1.5:3 concrete mix and integrated reinforced beam cage with Bhilai Fe-550D rebar.
                </p>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN (7 cols): Bill of Quantities Output */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-subtle space-y-5">
          
          {/* Summary Banner: Clean High-Contrast Industrial Theme */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-xl shadow-sm">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-orange-100 font-bold block">
                Total Estimated Material Cost
              </span>
              <div className="font-headline font-black text-2xl sm:text-3xl text-white tabular-nums mt-0.5">
                ₹{boqResult.totalEstimatedCost.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-orange-100/90 font-mono mt-0.5">
                Approx ₹{boqResult.costInLakhs} Lakhs • ₹{boqResult.ratePerSqFt}/sq.ft
              </div>
            </div>

            <div className="text-left sm:text-right border-t sm:border-t-0 sm:border-l border-orange-500/50 pt-2 sm:pt-0 sm:pl-4">
              <span className="text-[11px] text-orange-200 block font-mono">Total Built-up:</span>
              <span className="font-headline font-bold text-base sm:text-lg text-white">
                {boqResult.totalArea} sq.ft
              </span>
              <span className="text-[11px] text-orange-100 block">
                ({floors > 1 ? `${floors} Floors` : 'Single Floor'})
              </span>
            </div>
          </div>

          {/* Itemized BOQ Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500 font-mono">
                <tr>
                  <th scope="col" className="py-2.5 px-3">Material</th>
                  <th scope="col" className="py-2.5 px-3">Quantity Required</th>
                  <th scope="col" className="py-2.5 px-3">Est. Rate</th>
                  <th scope="col" className="py-2.5 px-3 text-right">Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                
                {/* Cement */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-3">
                    <strong className="text-slate-900 font-bold block">Cement (PPC/OPC)</strong>
                    <span className="text-[10px] text-slate-500">UltraTech / ACC Grade</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-900 text-sm">
                      {boqResult.breakdown.cement.displayQuantity} Bags
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      ({boqResult.breakdown.cement.weightKg.toLocaleString('en-IN')} kg)
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    ₹{boqResult.breakdown.cement.unitRate}/bag
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900">
                    ₹{boqResult.breakdown.cement.cost.toLocaleString('en-IN')}
                  </td>
                </tr>

                {/* Steel */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-3">
                    <strong className="text-slate-900 font-bold block">Steel / TMT Fe-550D</strong>
                    <span className="text-[10px] text-slate-500">Bhilai Primary Rebar</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-900 text-sm">
                      {boqResult.breakdown.steel.displayQuantity}
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      ({Math.round(boqResult.breakdown.steel.rawQuantityKg).toLocaleString('en-IN')} kg)
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    ₹{boqResult.breakdown.steel.unitRate}/kg
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900">
                    ₹{boqResult.breakdown.steel.cost.toLocaleString('en-IN')}
                  </td>
                </tr>

                {/* Sand */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-3">
                    <strong className="text-slate-900 font-bold block">Sand / Reti (Zone-II)</strong>
                    <span className="text-[10px] text-slate-500">Washed River / M-Sand</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-900 text-sm">
                      {boqResult.breakdown.sand.displayQuantity}
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      (100 cu.ft = 1 Brass)
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    ₹{boqResult.breakdown.sand.unitRate}/cu.ft
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900">
                    ₹{boqResult.breakdown.sand.cost.toLocaleString('en-IN')}
                  </td>
                </tr>

                {/* Aggregate */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-3">
                    <strong className="text-slate-900 font-bold block">Blue Granite (Gitti)</strong>
                    <span className="text-[10px] text-slate-500">20mm Machine Crushed</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-900 text-sm">
                      {boqResult.breakdown.aggregate.displayQuantity}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    ₹{boqResult.breakdown.aggregate.unitRate}/cu.ft
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900">
                    ₹{boqResult.breakdown.aggregate.cost.toLocaleString('en-IN')}
                  </td>
                </tr>

                {/* Bricks */}
                {boqResult.breakdown.bricks.rawQuantity > 0 && (
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-3">
                      <strong className="text-slate-900 font-bold block">Modular Bricks</strong>
                      <span className="text-[10px] text-slate-500">Fly-Ash / Red Clay</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-900 text-sm">
                        {boqResult.breakdown.bricks.displayQuantity} pcs
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      ₹{boqResult.breakdown.bricks.unitRate}/pc
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900">
                      ₹{boqResult.breakdown.bricks.cost.toLocaleString('en-IN')}
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          {/* Formulas Transparency Accordion */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setShowFormulaDetails(!showFormulaDetails)}
              className="w-full py-2.5 px-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700 transition-colors"
            >
              <span className="flex items-center gap-1.5 font-mono">
                <Info className="w-3.5 h-3.5 text-amber-600" />
                <span>Civil Engineering Formulas & Multiplication Coefficients</span>
              </span>
              {showFormulaDetails ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {showFormulaDetails && (
              <div className="p-3 bg-white text-xs font-mono text-slate-600 space-y-1.5 border-t border-slate-200">
                <div>• <strong>Cement:</strong> {boqResult.breakdown.cement.formula}</div>
                <div>• <strong>Steel (TMT):</strong> {boqResult.breakdown.steel.formula}</div>
                <div>• <strong>Sand (Reti):</strong> {boqResult.breakdown.sand.formula}</div>
                <div>• <strong>Aggregate (Gitti):</strong> {boqResult.breakdown.aggregate.formula}</div>
                {boqResult.breakdown.bricks.rawQuantity > 0 && (
                  <div>• <strong>Bricks:</strong> {boqResult.breakdown.bricks.formula}</div>
                )}
                <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-100">
                  Formulas reflect standard CPWD Schedule of Rates and IS 456 thumb rules. Actual quantities may vary based on structural design drawing and soil bearing capacity.
                </p>
              </div>
            )}
          </div>

          {/* Actions: Copy & RFQ */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">Copied to Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" />
                  <span>Copy BOQ Sheet</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDispatchRfq}
              className="flex-1 px-4 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
            >
              <span>Dispatch RFQ with this Estimation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default CivilEstimatorView;
