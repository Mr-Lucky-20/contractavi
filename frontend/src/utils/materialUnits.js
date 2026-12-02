// Dynamic Material Unit & Quantity Configuration
export const MATERIAL_UNIT_CONFIG = {
  'Steel/Saria': {
    unit: 'kg',
    unitLabelHi: 'किलोग्राम (kg)',
    defaultQty: 500,
    minQty: 50,
    step: 50,
  },
  Sand: {
    unit: 'Cubic Meter (m³)',
    unitLabelHi: 'घन मीटर (m³)',
    defaultQty: 10,
    minQty: 1,
    step: 1,
  },
  Aggregate: {
    unit: 'Cubic Meter (m³)',
    unitLabelHi: 'घन मीटर (m³)',
    defaultQty: 10,
    minQty: 1,
    step: 1,
  },
  Cement: {
    unit: 'Bags (50kg)',
    unitLabelHi: 'बोरी (50kg)',
    defaultQty: 50,
    minQty: 10,
    step: 5,
  },
  Bricks: {
    unit: 'Pieces',
    unitLabelHi: 'नग (Pieces)',
    defaultQty: 2000,
    minQty: 500,
    step: 100,
  },
};

export function getMaterialUnitConfig(materialType) {
  if (!materialType) {
    return MATERIAL_UNIT_CONFIG.Cement;
  }
  if (MATERIAL_UNIT_CONFIG[materialType]) {
    return MATERIAL_UNIT_CONFIG[materialType];
  }
  const lower = materialType.toLowerCase();
  if (lower.includes('steel') || lower.includes('saria') || lower.includes('tmt')) {
    return MATERIAL_UNIT_CONFIG['Steel/Saria'];
  }
  if (lower.includes('sand') || lower.includes('reti')) {
    return MATERIAL_UNIT_CONFIG.Sand;
  }
  if (lower.includes('agg') || lower.includes('gitti') || lower.includes('stone')) {
    return MATERIAL_UNIT_CONFIG.Aggregate;
  }
  if (lower.includes('brick') || lower.includes('block')) {
    return MATERIAL_UNIT_CONFIG.Bricks;
  }
  return MATERIAL_UNIT_CONFIG.Cement;
}

/**
 * Converts a vendor's listed unitPrice (e.g. per Metric Ton or per cu.ft)
 * into the normalized display unit price (e.g. per kg or per Cubic Meter).
 */
export function getNormalizedUnitPrice(item) {
  if (!item || !item.unitPrice) return 0;
  const price = Number(item.unitPrice) || 0;
  const rawUnit = (item.unit || '').toLowerCase();
  const targetConfig = getMaterialUnitConfig(item.materialType);

  if (targetConfig.unit === 'kg' && (rawUnit.includes('ton') || rawUnit.includes('mt'))) {
    return Math.round((price / 1000) * 100) / 100;
  }
  if (targetConfig.unit === 'Cubic Meter (m³)' && (rawUnit.includes('cu.ft') || rawUnit.includes('cubic foot'))) {
    return Math.round(price * 35.3147);
  }
  return price;
}
