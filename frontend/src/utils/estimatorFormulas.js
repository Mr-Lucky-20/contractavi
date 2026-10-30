/**
 * Civil Engineering Material Estimation Engine & Multilingual Content
 * Standards Reference: IS 456:2000, CPWD Specifications & Chhattisgarh Regional Construction Thumb Rules
 */

// Regional Benchmark Unit Rates (Chhattisgarh Market Averages 2024-2026)
export const CG_BENCHMARK_RATES = {
  cementPerBag: 340,         // ₹340 per 50kg bag (PPC / Grade 43/53 blend)
  steelPerKg: 55,            // ₹55 per kg / ₹55,000 per MT (Fe-550D TMT Bhilai/Raipur mills)
  sandPerCuFt: 48,           // ₹48 per cu.ft (Mahanadi / Sheonath river bed sand)
  aggregatePerCuFt: 38,      // ₹38 per cu.ft (10mm / 20mm blue granite crushed metal)
  brickPerPc: 8,             // ₹8 per standard clay burnt / fly-ash brick
};

/**
 * Standard CPWD / IS 456 Thumb Rule Coefficients
 */
export const ESTIMATION_COEFFICIENTS = {
  // 1. Full Residential Building (RCC Frame + Masonry + Internal/External Plaster + Flooring)
  fullHouse: {
    cementPerSqFt: 0.42,     // 0.40 - 0.45 bags per sq.ft built-up area
    steelKgPerSqFt: 3.8,     // 3.5 - 4.0 kg per sq.ft
    sandCuFtPerSqFt: 1.9,    // 1.8 - 2.0 cu.ft per sq.ft
    aggCuFtPerSqFt: 1.35,    // 1.2 - 1.4 cu.ft per sq.ft
    bricksPerSqFt: 19,       // 18 - 20 bricks per sq.ft (outer 9" + internal partitions)
  },

  // 2. RCC Roof Slab Only (Chhat Dhalai - M20 grade 1:1.5:3, standard 5-inch thick slab with beams)
  slabCasting: {
    cementPerSqFt: 0.18,     // ~0.18 bags per sq.ft of slab
    steelKgPerSqFt: 1.85,    // ~1.85 kg per sq.ft (main 10mm/12mm + distribution 8mm bars + beam cage)
    sandCuFtPerSqFt: 0.46,   // ~0.46 cu.ft per sq.ft
    aggCuFtPerSqFt: 0.76,    // ~0.76 cu.ft per sq.ft (10mm & 20mm mix)
    bricksPerSqFt: 0,
  },

  // 3. Brickwork Masonry Walls (Deewar Chunaai - 1:6 Cement Mortar)
  brickwork9Inch: {
    cementPerSqFt: 0.052,    // 0.052 bags per sq.ft of 9" wall
    steelKgPerSqFt: 0,
    sandCuFtPerSqFt: 0.26,   // 0.26 cu.ft per sq.ft
    aggCuFtPerSqFt: 0,
    bricksPerSqFt: 18,       // 18 standard bricks per sq.ft for 9" thick wall
  },
  brickwork4Inch: {
    cementPerSqFt: 0.026,
    steelKgPerSqFt: 0,
    sandCuFtPerSqFt: 0.13,
    aggCuFtPerSqFt: 0,
    bricksPerSqFt: 9,        // 9 standard bricks per sq.ft for 4.5" partition wall
  },

  // 4. Wall Plastering (1:4 to 1:6 mix)
  plasterInternal: {
    cementPerSqFt: 0.035,    // 12mm thick internal plaster
    steelKgPerSqFt: 0,
    sandCuFtPerSqFt: 0.15,
    aggCuFtPerSqFt: 0,
    bricksPerSqFt: 0,
  },
  plasterExternal: {
    cementPerSqFt: 0.055,    // 18-20mm double coat external waterproof plaster
    steelKgPerSqFt: 0,
    sandCuFtPerSqFt: 0.22,
    aggCuFtPerSqFt: 0,
    bricksPerSqFt: 0,
  },
};

/**
 * Perform civil material calculation with transparent math
 */
export function calculateMaterialEstimation({
  projectType = 'fullHouse',
  areaSqFt = 1000,
  floors = 1,
  subOption = 'standard',
}) {
  const safeArea = Math.max(1, Number(areaSqFt) || 0);
  const safeFloors = Math.max(1, Number(floors) || 1);
  const totalBuiltUpArea = projectType === 'fullHouse' ? safeArea * safeFloors : safeArea;

  let coeffs = ESTIMATION_COEFFICIENTS.fullHouse;
  let formulaTypeLabel = 'Full Residential House (IS 456 / CPWD)';

  if (projectType === 'slabCasting') {
    coeffs = ESTIMATION_COEFFICIENTS.slabCasting;
    formulaTypeLabel = 'RCC Slab Casting M20 Grade (5" Depth + Beams)';
  } else if (projectType === 'brickwork') {
    if (subOption === '4inch') {
      coeffs = ESTIMATION_COEFFICIENTS.brickwork4Inch;
      formulaTypeLabel = '4.5" Partition Wall Masonry (1:6 Mortar)';
    } else {
      coeffs = ESTIMATION_COEFFICIENTS.brickwork9Inch;
      formulaTypeLabel = '9" Load Bearing Outer Wall Masonry (1:6 Mortar)';
    }
  } else if (projectType === 'plaster') {
    if (subOption === 'external') {
      coeffs = ESTIMATION_COEFFICIENTS.plasterExternal;
      formulaTypeLabel = '18mm Double-Coat External Plaster';
    } else {
      coeffs = ESTIMATION_COEFFICIENTS.plasterInternal;
      formulaTypeLabel = '12mm Internal Smooth Plaster';
    }
  }

  // Quantities
  const cementBags = Math.round(totalBuiltUpArea * coeffs.cementPerSqFt);
  const steelKg = Math.round(totalBuiltUpArea * coeffs.steelKgPerSqFt);
  const steelTonnes = Number((steelKg / 1000).toFixed(2));
  const sandCuFt = Math.round(totalBuiltUpArea * coeffs.sandCuFtPerSqFt);
  const sandBrass = Number((sandCuFt / 100).toFixed(1)); // 100 cu.ft = 1 Brass in India
  const aggCuFt = Math.round(totalBuiltUpArea * coeffs.aggCuFtPerSqFt);
  const aggBrass = Number((aggCuFt / 100).toFixed(1));
  const bricksCount = Math.round(totalBuiltUpArea * coeffs.bricksPerSqFt);

  // Costs
  const cementCost = cementBags * CG_BENCHMARK_RATES.cementPerBag;
  const steelCost = steelKg * CG_BENCHMARK_RATES.steelPerKg;
  const sandCost = sandCuFt * CG_BENCHMARK_RATES.sandPerCuFt;
  const aggCost = aggCuFt * CG_BENCHMARK_RATES.aggregatePerCuFt;
  const bricksCost = bricksCount * CG_BENCHMARK_RATES.brickPerPc;

  const totalCost = cementCost + steelCost + sandCost + aggCost + bricksCost;

  return {
    projectType,
    subOption,
    baseArea: safeArea,
    floors: safeFloors,
    totalArea: totalBuiltUpArea,
    formulaTypeLabel,
    breakdown: {
      cement: {
        rawQuantity: cementBags,
        displayQuantity: cementBags.toLocaleString('en-IN'),
        unit: 'bags',
        weightKg: cementBags * 50,
        coeff: coeffs.cementPerSqFt,
        rate: CG_BENCHMARK_RATES.cementPerBag,
        cost: cementCost,
        formula: `${totalBuiltUpArea} sq.ft × ${coeffs.cementPerSqFt} bags/sq.ft = ${cementBags} Bags (50kg each)`,
      },
      steel: {
        rawQuantityKg: steelKg,
        rawQuantityTonnes: steelTonnes,
        displayQuantity: steelTonnes > 0 ? `${steelTonnes} MT (${steelKg.toLocaleString('en-IN')} kg)` : '0 kg',
        unit: 'MT / Tonnes',
        coeff: coeffs.steelKgPerSqFt,
        rate: CG_BENCHMARK_RATES.steelPerKg,
        cost: steelCost,
        formula: `${totalBuiltUpArea} sq.ft × ${coeffs.steelKgPerSqFt} kg/sq.ft = ${steelKg} kg (${steelTonnes} Metric Tonnes)`,
      },
      sand: {
        rawQuantityCuFt: sandCuFt,
        rawQuantityBrass: sandBrass,
        displayQuantity: `${sandCuFt.toLocaleString('en-IN')} cu.ft (~${sandBrass} Brass)`,
        unit: 'cu.ft',
        coeff: coeffs.sandCuFtPerSqFt,
        rate: CG_BENCHMARK_RATES.sandPerCuFt,
        cost: sandCost,
        formula: `${totalBuiltUpArea} sq.ft × ${coeffs.sandCuFtPerSqFt} cu.ft/sq.ft = ${sandCuFt} cu.ft (~${sandBrass} Brass)`,
      },
      aggregate: {
        rawQuantityCuFt: aggCuFt,
        rawQuantityBrass: aggBrass,
        displayQuantity: `${aggCuFt.toLocaleString('en-IN')} cu.ft (~${aggBrass} Brass)`,
        unit: 'cu.ft',
        coeff: coeffs.aggCuFtPerSqFt,
        rate: CG_BENCHMARK_RATES.aggregatePerCuFt,
        cost: aggCost,
        formula: `${totalBuiltUpArea} sq.ft × ${coeffs.aggCuFtPerSqFt} cu.ft/sq.ft = ${aggCuFt} cu.ft (~${aggBrass} Brass)`,
      },
      bricks: {
        rawQuantity: bricksCount,
        displayQuantity: bricksCount.toLocaleString('en-IN'),
        unit: 'bricks',
        coeff: coeffs.bricksPerSqFt,
        rate: CG_BENCHMARK_RATES.brickPerPc,
        cost: bricksCost,
        formula: `${totalBuiltUpArea} sq.ft × ${coeffs.bricksPerSqFt} pcs/sq.ft = ${bricksCount} Pieces`,
      },
    },
    totalEstimatedCost: totalCost,
    costInLakhs: (totalCost / 100000).toFixed(2),
    ratePerSqFt: totalBuiltUpArea > 0 ? Math.round(totalCost / totalBuiltUpArea) : 0,
  };
}

/**
 * Multilingual Dictionaries: English, Hindi (हिन्दी), Hinglish / Chhattisgarhi
 */
export const ESTIMATOR_TRANSLATIONS = {
  en: {
    langLabel: 'English',
    badge: 'CIVIL ESTIMATOR',
    title: 'Civil Material Assistant',
    subtitle: 'CPWD & IS 456 standard material estimation for home & civil projects',
    chatWelcome: 'Hello! Not sure how much cement, steel/saria, or sand you need for your construction? Select what you want to build and let the civil math do the work!',
    step1Title: 'Step 1: What are you planning to construct?',
    step2Title: 'Step 2: What is the plot or surface area?',
    step3Title: 'Step 3: Select project specifications',
    resultTitle: 'Estimated Bill of Quantities (BOQ)',
    resultSubtitle: 'Deterministic estimation based on standard civil thumb rules (IS 456:2000)',
    formulaHeader: 'Transparent Civil Formula Breakdown',
    totalBudget: 'Estimated Material Cost',
    budgetNote: 'Based on prevailing Chhattisgarh market rates (Raipur/Bhilai/Bilaspur)',
    findSuppliersBtn: 'Find Nearby Suppliers',
    requestRfqBtn: 'Dispatch Quote Request (RFQ)',
    copyEstimateBtn: 'Copy Estimate Summary',
    copiedText: 'Copied to Clipboard!',
    recalculateBtn: 'Recalculate / Change Input',
    quickPresets: 'Popular Plot Sizes:',
    customDimensions: 'Custom Dimensions (Length × Width or sq.ft):',
    lengthLabel: 'Length (ft)',
    widthLabel: 'Width (ft)',
    totalAreaLabel: 'Total Area (sq.ft)',
    orEnterTotal: 'or direct sq.ft',
    continueBtn: 'Continue to Specs',
    
    // Project types
    projects: {
      fullHouse: {
        label: 'Full House Construction',
        desc: 'Complete foundation, RCC structure, brick walls, and plaster',
        icon: 'home',
      },
      slabCasting: {
        label: 'Roof Slab Casting (Chhat)',
        desc: 'M20 grade RCC roof casting with beam reinforcement',
        icon: 'layers',
      },
      brickwork: {
        label: 'Brickwork / Masonry Walls',
        desc: 'Standard burnt clay or fly-ash brick masonry in 1:6 mortar',
        icon: 'wall',
      },
      plaster: {
        label: 'Wall Plastering',
        desc: 'Internal 12mm or external 18mm smooth cement plaster',
        icon: 'plaster',
      },
    },

    // Specs
    floorsQuestion: 'How many floors (levels) are you constructing?',
    floorsOptions: [
      { id: 1, label: 'Ground Floor Only (1 Level)' },
      { id: 2, label: 'G + 1 (2 Floors / Duplex)' },
      { id: 3, label: 'G + 2 (3 Floors / Multi-storey)' },
    ],
    wallThicknessQuestion: 'Choose wall thickness:',
    wallOptions: [
      { id: '9inch', label: '9-inch External Load-bearing Wall' },
      { id: '4inch', label: '4.5-inch Internal Partition Wall' },
    ],
    plasterTypeQuestion: 'Choose plaster surface type:',
    plasterOptions: [
      { id: 'internal', label: '12mm Internal Smooth Plaster (1:6)' },
      { id: 'external', label: '18mm External Waterproof Plaster (1:4)' },
    ],

    // Materials
    materials: {
      cement: 'Cement (PPC / 53-Grade)',
      steel: 'Steel / Saria (Fe-550D TMT)',
      sand: 'Sand / Reti (River / M-Sand)',
      aggregate: 'Aggregate / Gitti (10mm/20mm)',
      bricks: 'Bricks (Red / Fly-Ash)',
    },

    civilNote: 'Civil Engineering Note: Actual site consumption can vary ±5% based on site soil bearing capacity, wastage, and architectural layout.',
  },

  hi: {
    langLabel: 'हिन्दी',
    badge: 'निर्माण सामग्री कैलकुलेटर',
    title: 'सिविल सामग्री सहायक',
    subtitle: 'मकान, छत ढलाई एवं निर्माण हेतु सटीक सामग्री व बजट कैलकुलेटर (IS 456 मानक)',
    chatWelcome: 'नमस्ते! क्या आप जानना चाहते हैं कि आपके मकान या निर्माण कार्य में कितना सीमेंट, सरिया, रेत और गिट्टी लगेगा? नीचे विकल्प चुनकर तुरंत सटीक गणना देखें।',
    step1Title: 'चरण 1: आप किस प्रकार का निर्माण कार्य कर रहे हैं?',
    step2Title: 'चरण 2: प्लॉट या छत का क्षेत्रफल (Area) कितना है?',
    step3Title: 'चरण 3: निर्माण की विशेषताएं चुनें',
    resultTitle: 'अनुमानित सामग्री सूची (BOQ)',
    resultSubtitle: 'CPWD एवं IS 456:2000 सिविल इंजीनियरिंग नियमों पर आधारित पारदर्शी गणना',
    formulaHeader: 'उपयोग किया गया सिविल फॉर्मूला',
    totalBudget: 'सामग्रियों की अनुमानित लागत',
    budgetNote: 'छत्तीसगढ़ (रायपुर, भिलाई, बिलासपुर) के वर्तमान बाजार भाव पर आधारित',
    findSuppliersBtn: 'नजदीकी सप्लायर खोजें',
    requestRfqBtn: 'दुकानदार से कोटेशन (RFQ) मंगाएं',
    copyEstimateBtn: 'सामग्री सूची कॉपी करें',
    copiedText: 'क्लिपबोर्ड में कॉपी हो गया!',
    recalculateBtn: 'दोबारा गणना करें',
    quickPresets: 'सामान्य प्लॉट साइज चुनें:',
    customDimensions: 'कस्टम नाप (लंबाई × चौड़ाई या वर्ग फीट):',
    lengthLabel: 'लंबाई (फीट)',
    widthLabel: 'चौड़ाई (फीट)',
    totalAreaLabel: 'कुल क्षेत्रफल (वर्ग फीट)',
    orEnterTotal: 'या सीधे वर्ग फीट लिखें',
    continueBtn: 'आगे बढ़ें',

    projects: {
      fullHouse: {
        label: 'पूरा नया मकान निर्माण',
        desc: 'नींव, बीम, कॉलम, छत ढलाई, ईंट चुनाई एवं संपूर्ण प्लास्टर',
        icon: 'home',
      },
      slabCasting: {
        label: 'छत ढलाई (RCC Roof Slab)',
        desc: 'M20 ग्रेड 5 इंच कंक्रीट छत एवं बीम का सरिया व मसाला',
        icon: 'layers',
      },
      brickwork: {
        label: 'दीवार की ईंट चुनाई',
        desc: 'लाल भट्ठा ईंट या फ्लाई-ऐश ईंट की जोड़ाई (1:6 सीमेंट मसाला)',
        icon: 'wall',
      },
      plaster: {
        label: 'दीवार प्लास्टर कार्य',
        desc: 'अंदरूनी 12mm या बाहरी 18mm वाटरप्रूफ प्लास्टर',
        icon: 'plaster',
      },
    },

    floorsQuestion: 'मकान कितने मंजिल (Floors) का बनेगा?',
    floorsOptions: [
      { id: 1, label: 'केवल ग्राउंड फ्लोर (1 मंजिल)' },
      { id: 2, label: 'G + 1 (2 मंजिला मकान / डुप्लेक्स)' },
      { id: 3, label: 'G + 2 (3 मंजिला मकान)' },
    ],
    wallThicknessQuestion: 'दीवार की मोटाई चुनें:',
    wallOptions: [
      { id: '9inch', label: '9 इंच बाहरी मुख्य दीवार (Double Brick)' },
      { id: '4inch', label: '4.5 इंच अंदरूनी पार्टीशन दीवार (Single Brick)' },
    ],
    plasterTypeQuestion: 'प्लास्टर का प्रकार चुनें:',
    plasterOptions: [
      { id: 'internal', label: '12mm अंदरूनी चिकना प्लास्टर (1:6)' },
      { id: 'external', label: '18mm बाहरी वाटरप्रूफ प्लास्टर (1:4)' },
    ],

    materials: {
      cement: 'सीमेंट (PPC / 53 ग्रेड बोरी)',
      steel: 'सरिया / TMT (Fe-550D ब्रांडेड)',
      sand: 'रेत / बालू (महानदी/शिवनाथ रेत)',
      aggregate: 'गिट्टी (10mm एवं 20mm मिक्स)',
      bricks: 'ईंट (भट्ठा पक्की या फ्लाई ऐश)',
    },

    civilNote: 'सिविल नोट: साइट की मिट्टी और नक्शे के आधार पर सामग्री में ±5% का अंतर आ सकता है। 1 ब्रास = 100 घन फीट।',
  },

  hinglish: {
    langLabel: 'Hinglish / CG',
    badge: 'SITE ASSISTANT',
    title: 'Site Material & Kharch Calculator',
    subtitle: 'Chhat dhalai, makaan aur deewar ke liye Saria, Cement, Reti ka exact hisab',
    chatWelcome: 'Ram Ram! Construction karwa rahe hain aur samajh nahi aa raha kitna cement, saria ya reti mangwana padega? Niche select karein aur exact hisab paayein.',
    step1Title: 'Step 1: Aapko kis cheez ka estimate nikalna hai?',
    step2Title: 'Step 2: Plot ya Chhat ka area kitna square feet hai?',
    step3Title: 'Step 3: Site specification chunein',
    resultTitle: 'Estimated BOQ & Kharch (सामग्री का हिसाब)',
    resultSubtitle: 'Engineers ke standard thumb rules ke hisab se exact calculated list',
    formulaHeader: 'Kaise Calculate Hua? (Transparent Formula)',
    totalBudget: 'Kul Estimated Kharch (CG Rates)',
    budgetNote: 'Raipur, Bhilai, Bilaspur ke local mandi bhav ke mutabiq',
    findSuppliersBtn: 'Nazdeeki Dukaandar Khojein',
    requestRfqBtn: 'Dukaandar ko RFQ / Rate Poochhein',
    copyEstimateBtn: 'Estimate Copy Karein',
    copiedText: 'Estimate copy ho gaya!',
    recalculateBtn: 'Fir se Calculate karein',
    quickPresets: 'Standard Plot Sizes:',
    customDimensions: 'Custom Plot Size (L × W ya direct Sq.ft):',
    lengthLabel: 'Length (ft)',
    widthLabel: 'Width (ft)',
    totalAreaLabel: 'Total Sq.ft',
    orEnterTotal: 'ya direct square feet daalein',
    continueBtn: 'Aage Badhein',

    projects: {
      fullHouse: {
        label: 'Pura Makaan Banana Hai',
        desc: 'Foundation, RCC pillars, Chhat, Eent chunaai aur Plaster pura',
        icon: 'home',
      },
      slabCasting: {
        label: 'Chhat Dhalai (Roof Slab)',
        desc: '5 inch moti chhat ke liye cement, saria, reti aur gitti ka hisab',
        icon: 'layers',
      },
      brickwork: {
        label: 'Deewar Chunaai (Brickwork)',
        desc: 'Bhatta eent ya fly-ash block ki deewar jodai',
        icon: 'wall',
      },
      plaster: {
        label: 'Plaster Work',
        desc: 'Ghar ke andar ya bahar ka cement plaster',
        icon: 'plaster',
      },
    },

    floorsQuestion: 'Kitna manzil (Floors) banana hai?',
    floorsOptions: [
      { id: 1, label: 'Sirf Ground Floor (1 Manzil)' },
      { id: 2, label: 'G + 1 (2 Manzila Makaan)' },
      { id: 3, label: 'G + 2 (3 Manzila Makaan)' },
    ],
    wallThicknessQuestion: 'Deewar kitne inch ki banani hai?',
    wallOptions: [
      { id: '9inch', label: '9 inch Bahar ki Main Deewar' },
      { id: '4inch', label: '4.5 inch Andar ki Partition Deewar' },
    ],
    plasterTypeQuestion: 'Plaster kahan karna hai?',
    plasterOptions: [
      { id: 'internal', label: 'Andar ka 12mm Smooth Plaster' },
      { id: 'external', label: 'Bahar ka 18mm Waterproof Plaster' },
    ],

    materials: {
      cement: 'Cement (50 kg bori)',
      steel: 'Saria / TMT (Bhilai/Raipur Mill)',
      sand: 'Reti / Baloo (Mahanadi Sand)',
      aggregate: 'Gitti (10mm/20mm)',
      bricks: 'Bhatta Eent (Pieces)',
    },

    civilNote: 'Site Note: 1 Brass me 100 cubic feet reti/gitti aati hai. 1 Bori cement = 50 kg.',
  },
};
