import mongoose from 'mongoose';
import { Order } from '../models/Order.js';
import { Owner } from '../models/Owner.js';

const DEFAULT_COST_RATIO = 0.76;
const DEFAULT_GST_RATE = 0.18;
const ADMIN_COMMISSION_RATE = 0.02;

const PAYMENT_METHODS = ['UPI', 'Cash', 'Card', 'Bank Transfer', 'Credit'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON_TO_SUN_ORDER = [1, 2, 3, 4, 5, 6, 0];

/**
 * Compute start Date for supported dateRange presets.
 */
export function resolveDateRangeStart(dateRange = 'all', now = new Date(), customStart = null) {
  if (dateRange === 'custom' && customStart) {
    const parsed = new Date(customStart);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const ref = new Date(now);
  switch (dateRange) {
    case '1h': {
      return new Date(ref.getTime() - 60 * 60 * 1000);
    }
    case 'today': {
      const start = new Date(ref);
      start.setHours(0, 0, 0, 0);
      return start;
    }
    case '7d': {
      const start = new Date(ref);
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      return start;
    }
    case '30d': {
      const start = new Date(ref);
      start.setDate(start.getDate() - 29);
      start.setHours(0, 0, 0, 0);
      return start;
    }
    case 'multi_month': {
      const start = new Date(ref);
      start.setMonth(start.getMonth() - 5);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      return start;
    }
    case 'all':
    default:
      return null;
  }
}

/**
 * Normalize order and line-item financials, deriving safe defaults for legacy orders.
 */
export function normalizeOrderFinancials(order, categoryFilter = 'all') {
  const rawItems = Array.isArray(order.items) ? order.items : [];
  const filteredItems =
    categoryFilter && categoryFilter !== 'all'
      ? rawItems.filter((item) => item.materialType === categoryFilter)
      : rawItems;

  if (filteredItems.length === 0 && categoryFilter && categoryFilter !== 'all') {
    return null;
  }

  const normalizedItems = filteredItems.map((item) => {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
    const lineRevenue =
      Number(item.subtotal) > 0 ? Number(item.subtotal) : Math.round(qty * unitPrice * 100) / 100;
    const unitCost =
      item.unitCost != null
        ? Math.max(0, Number(item.unitCost))
        : Math.round(unitPrice * DEFAULT_COST_RATIO * 100) / 100;
    const lineCost =
      item.lineCost != null
        ? Math.max(0, Number(item.lineCost))
        : Math.round(lineRevenue * DEFAULT_COST_RATIO * 100) / 100;
    const lineTax = Math.round(((lineRevenue * DEFAULT_GST_RATE) / (1 + DEFAULT_GST_RATE)) * 100) / 100;
    const lineProfit =
      item.lineProfit != null
        ? Number(item.lineProfit)
        : Math.round((lineRevenue - lineTax - lineCost) * 100) / 100;

    return {
      materialType: item.materialType || 'Other',
      brand: item.brand || item.materialType || 'Material',
      unit: item.unit || 'Units',
      quantity: qty,
      unitPrice,
      unitCost,
      lineRevenue,
      lineCost,
      lineProfit,
    };
  });

  const isFilteredByCategory = categoryFilter && categoryFilter !== 'all';
  const itemsRevenue = normalizedItems.reduce((acc, i) => acc + i.lineRevenue, 0);
  const grandTotal = isFilteredByCategory
    ? itemsRevenue
    : Number(order.totalEstimatedAmount) > 0
      ? Number(order.totalEstimatedAmount)
      : itemsRevenue;

  const discountAmount = isFilteredByCategory ? 0 : Math.max(0, Number(order.discountAmount) || 0);
  const taxAmount =
    !isFilteredByCategory && order.taxAmount != null
      ? Math.max(0, Number(order.taxAmount))
      : Math.round(((grandTotal * DEFAULT_GST_RATE) / (1 + DEFAULT_GST_RATE)) * 100) / 100;

  const subtotalAmount =
    !isFilteredByCategory && order.subtotalAmount != null
      ? Math.max(0, Number(order.subtotalAmount))
      : Math.round(Math.max(0, grandTotal - taxAmount + discountAmount) * 100) / 100;

  const itemsCost = normalizedItems.reduce((acc, i) => acc + i.lineCost, 0);
  const totalCost =
    !isFilteredByCategory && order.totalCost != null
      ? Math.max(0, Number(order.totalCost))
      : itemsCost > 0
        ? Math.round(itemsCost * 100) / 100
        : Math.round(grandTotal * DEFAULT_COST_RATIO * 100) / 100;

  const netProfit =
    !isFilteredByCategory && order.netProfit != null
      ? Number(order.netProfit)
      : Math.round((grandTotal - taxAmount - totalCost) * 100) / 100;

  const unitsSold = normalizedItems.reduce((acc, i) => acc + i.quantity, 0);
  const paymentMethod = PAYMENT_METHODS.includes(order.paymentMethod) ? order.paymentMethod : 'UPI';

  return {
    _id: String(order._id || ''),
    invoiceId: `BP-${String(order._id || '000000').slice(-6).toUpperCase()}`,
    ownerId: order.ownerId ? String(order.ownerId) : '',
    storeName: order.storeName || 'BuildPlus Depot',
    contractorName: order.contractorName || 'Walk-in Contractor',
    phone: order.phone || '',
    buyerUserId: order.buyerUserId ? String(order.buyerUserId) : '',
    status: order.status || 'Pending',
    paymentMethod,
    createdAt: order.createdAt ? new Date(order.createdAt) : new Date(),
    itemsCount: normalizedItems.length,
    unitsSold,
    subtotalAmount,
    discountAmount,
    taxAmount,
    grandTotal,
    totalCost,
    netProfit,
    items: normalizedItems,
  };
}

/**
 * Pure aggregation engine over normalized orders (used by both live DB queries and tests).
 */
export function aggregateAnalyticsFromOrders(
  rawOrders,
  {
    scope = 'supplier',
    supplierMap = {},
    dateRange = 'all',
    customStart = null,
    customEnd = null,
    category = 'all',
    supplierId = 'all',
    now = new Date(),
  } = {}
) {
  const startDate = resolveDateRangeStart(dateRange, now, customStart);
  const endDate =
    dateRange === 'custom' && customEnd && !Number.isNaN(new Date(customEnd).getTime())
      ? new Date(customEnd)
      : null;

  const activeOrders = [];
  for (const raw of rawOrders) {
    if (raw.status === 'Cancelled') continue;
    const created = raw.createdAt ? new Date(raw.createdAt) : new Date();
    if (startDate && created < startDate) continue;
    if (endDate && created > endDate) continue;
    if (scope === 'admin' && supplierId && supplierId !== 'all') {
      if (String(raw.ownerId) !== String(supplierId)) continue;
    }
    const normalized = normalizeOrderFinancials(raw, category);
    if (normalized) {
      activeOrders.push(normalized);
    }
  }

  let totalRevenue = 0;
  let totalCost = 0;
  let netProfit = 0;
  let taxTotal = 0;
  let totalUnitsSold = 0;

  const customerOrderCounts = new Map();
  const monthlyMap = new Map();
  const paymentMap = new Map(PAYMENT_METHODS.map((m) => [m, { method: m, amount: 0, count: 0 }]));
  const dowStats = Array.from({ length: 7 }, (_, idx) => ({
    dayIndex: idx,
    day: FULL_DAY_NAMES[idx],
    shortDay: DAY_NAMES[idx],
    orders: 0,
    customerSet: new Set(),
    revenue: 0,
  }));
  const hourlyStats = Array.from({ length: 15 }, (_, idx) => {
    const hour = idx + 8; // 08:00 to 22:00
    return {
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      orders: 0,
      revenue: 0,
    };
  });
  const categoryMap = new Map();
  const productMap = new Map();
  const supplierPerfMap = new Map();

  const ordersLog = [];
  const orderItemsBreakdown = [];

  for (const ord of activeOrders) {
    totalRevenue += ord.grandTotal;
    totalCost += ord.totalCost;
    netProfit += ord.netProfit;
    taxTotal += ord.taxAmount;
    totalUnitsSold += ord.unitsSold;

    const customerKey = ord.buyerUserId || ord.phone || ord.contractorName || ord._id;
    customerOrderCounts.set(customerKey, (customerOrderCounts.get(customerKey) || 0) + 1);

    // Monthly series
    const dt = ord.createdAt;
    const monthKey = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const monthLabel = dt.toLocaleString('en-IN', { month: 'short', year: '2-digit' });
    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, { monthKey, label: monthLabel, revenue: 0, cost: 0, netProfit: 0, orders: 0 });
    }
    const mEntry = monthlyMap.get(monthKey);
    mEntry.revenue += ord.grandTotal;
    mEntry.cost += ord.totalCost;
    mEntry.netProfit += ord.netProfit;
    mEntry.orders += 1;

    // Payment method
    const pEntry = paymentMap.get(ord.paymentMethod) || paymentMap.get('UPI');
    pEntry.amount += ord.grandTotal;
    pEntry.count += 1;

    // Day-of-week
    const dow = dt.getDay();
    dowStats[dow].orders += 1;
    dowStats[dow].customerSet.add(customerKey);
    dowStats[dow].revenue += ord.grandTotal;

    // Hourly rush (clamp outside 08-22 into nearest or skip if out of operating hours; include 08-22)
    const hr = dt.getHours();
    if (hr >= 8 && hr <= 22) {
      const slot = hourlyStats[hr - 8];
      slot.orders += 1;
      slot.revenue += ord.grandTotal;
    }

    // Supplier performance (Admin)
    if (!supplierPerfMap.has(ord.ownerId)) {
      const supInfo = supplierMap[ord.ownerId] || {};
      supplierPerfMap.set(ord.ownerId, {
        ownerId: ord.ownerId,
        storeName: supInfo.storeName || ord.storeName || 'Unknown Depot',
        city: supInfo.city || 'Chhattisgarh',
        orders: 0,
        unitsSold: 0,
        revenue: 0,
        cost: 0,
        netProfit: 0,
      });
    }
    const sp = supplierPerfMap.get(ord.ownerId);
    sp.orders += 1;
    sp.unitsSold += ord.unitsSold;
    sp.revenue += ord.grandTotal;
    sp.cost += ord.totalCost;
    sp.netProfit += ord.netProfit;

    ordersLog.push({
      invoiceId: ord.invoiceId,
      dateTime: dt.toISOString(),
      customerName: ord.contractorName,
      customerPhone: ord.phone,
      supplierName: supplierMap[ord.ownerId]?.storeName || ord.storeName,
      itemsCount: ord.itemsCount,
      subtotal: Math.round(ord.subtotalAmount * 100) / 100,
      discount: Math.round(ord.discountAmount * 100) / 100,
      tax: Math.round(ord.taxAmount * 100) / 100,
      grandTotal: Math.round(ord.grandTotal * 100) / 100,
      totalCost: Math.round(ord.totalCost * 100) / 100,
      netProfit: Math.round(ord.netProfit * 100) / 100,
      paymentMethod: ord.paymentMethod,
      status: ord.status,
    });

    for (const item of ord.items) {
      const cat = item.materialType || 'Other';
      if (!categoryMap.has(cat)) {
        categoryMap.set(cat, { category: cat, units: 0, revenue: 0, netProfit: 0 });
      }
      const cEntry = categoryMap.get(cat);
      cEntry.units += item.quantity;
      cEntry.revenue += item.lineRevenue;
      cEntry.netProfit += item.lineProfit;

      const prodKey = `${item.brand}__${cat}`;
      if (!productMap.has(prodKey)) {
        productMap.set(prodKey, {
          name: item.brand,
          category: cat,
          unit: item.unit,
          unitsSold: 0,
          revenue: 0,
          netProfit: 0,
        });
      }
      const prodEntry = productMap.get(prodKey);
      prodEntry.unitsSold += item.quantity;
      prodEntry.revenue += item.lineRevenue;
      prodEntry.netProfit += item.lineProfit;

      orderItemsBreakdown.push({
        invoiceId: ord.invoiceId,
        dateTime: dt.toISOString(),
        productName: item.brand,
        category: cat,
        qty: item.quantity,
        unit: item.unit,
        unitCost: Math.round(item.unitCost * 100) / 100,
        unitPrice: Math.round(item.unitPrice * 100) / 100,
        lineCost: Math.round(item.lineCost * 100) / 100,
        lineRevenue: Math.round(item.lineRevenue * 100) / 100,
        netProfit: Math.round(item.lineProfit * 100) / 100,
        paymentMethod: ord.paymentMethod,
      });
    }
  }

  const totalOrders = activeOrders.length;
  const averageOrderValue = totalOrders > 0 ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0;
  const profitMarginPct = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 1000) / 10 : 0;
  const platformCommission = scope === 'admin' ? Math.round(totalRevenue * ADMIN_COMMISSION_RATE * 100) / 100 : 0;

  let uniqueCustomers = 0;
  let repeatCustomers = 0;
  for (const count of customerOrderCounts.values()) {
    uniqueCustomers += 1;
    if (count > 1) repeatCustomers += 1;
  }

  const monthlySeries = Array.from(monthlyMap.values())
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .map((m) => ({
      ...m,
      revenue: Math.round(m.revenue * 100) / 100,
      cost: Math.round(m.cost * 100) / 100,
      netProfit: Math.round(m.netProfit * 100) / 100,
    }));

  const paymentMethods = Array.from(paymentMap.values()).map((p) => ({
    method: p.method,
    amount: Math.round(p.amount * 100) / 100,
    count: p.count,
    sharePct: totalRevenue > 0 ? Math.round((p.amount / totalRevenue) * 1000) / 10 : 0,
  }));

  // Day of week Mon -> Sun
  const dayOfWeekRaw = MON_TO_SUN_ORDER.map((idx) => {
    const d = dowStats[idx];
    return {
      day: d.day,
      shortDay: d.shortDay,
      orders: d.orders,
      customers: d.customerSet.size,
      revenue: Math.round(d.revenue * 100) / 100,
      sharePct: totalOrders > 0 ? Math.round((d.orders / totalOrders) * 1000) / 10 : 0,
    };
  });
  let peakDay = dayOfWeekRaw[0];
  for (const d of dayOfWeekRaw) {
    if (d.orders > peakDay.orders || (d.orders === peakDay.orders && d.revenue > peakDay.revenue)) {
      peakDay = d;
    }
  }
  const dayOfWeek = dayOfWeekRaw.map((d) => ({
    ...d,
    isPeak: peakDay.orders > 0 && d.day === peakDay.day,
  }));

  // Hourly rush
  let peakHour = hourlyStats[0];
  for (const h of hourlyStats) {
    if (h.orders > peakHour.orders || (h.orders === peakHour.orders && h.revenue > peakHour.revenue)) {
      peakHour = h;
    }
  }
  const hourlyTraffic = hourlyStats.map((h) => ({
    ...h,
    revenue: Math.round(h.revenue * 100) / 100,
    isPeak: peakHour.orders > 0 && h.hour === peakHour.hour,
  }));

  const categoryShare = Array.from(categoryMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .map((c) => ({
      category: c.category,
      units: c.units,
      revenue: Math.round(c.revenue * 100) / 100,
      netProfit: Math.round(c.netProfit * 100) / 100,
      sharePct: totalRevenue > 0 ? Math.round((c.revenue / totalRevenue) * 1000) / 10 : 0,
    }));

  const topProductsSorted = Array.from(productMap.values())
    .sort((a, b) => b.revenue - a.revenue || b.unitsSold - a.unitsSold)
    .slice(0, 10);
  const maxProdRevenue = topProductsSorted[0]?.revenue || 1;
  const topProducts = topProductsSorted.map((p, idx) => ({
    rank: idx + 1,
    name: p.name,
    category: p.category,
    unit: p.unit,
    unitsSold: p.unitsSold,
    revenue: Math.round(p.revenue * 100) / 100,
    netProfit: Math.round(p.netProfit * 100) / 100,
    shareOfMaxPct: Math.round((p.revenue / maxProdRevenue) * 100),
  }));

  const supplierPerformance =
    scope === 'admin'
      ? Array.from(supplierPerfMap.values())
          .sort((a, b) => b.revenue - a.revenue)
          .map((s) => ({
            ...s,
            revenue: Math.round(s.revenue * 100) / 100,
            cost: Math.round(s.cost * 100) / 100,
            netProfit: Math.round(s.netProfit * 100) / 100,
            marginPct: s.revenue > 0 ? Math.round((s.netProfit / s.revenue) * 1000) / 10 : 0,
          }))
      : [];

  return {
    scope,
    filters: { dateRange, category, supplierId },
    kpis: {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      netProfit: Math.round(netProfit * 100) / 100,
      profitMarginPct,
      totalOrders,
      averageOrderValue,
      totalUnitsSold,
      uniqueCustomers,
      repeatCustomers,
      taxTotal: Math.round(taxTotal * 100) / 100,
      platformCommission,
    },
    profitBreakdown: {
      netOperatingProfit: Math.round(Math.max(0, netProfit - platformCommission) * 100) / 100,
      cogs: Math.round(totalCost * 100) / 100,
      taxGst: Math.round(taxTotal * 100) / 100,
      platformCommission,
    },
    monthlySeries,
    paymentMethods,
    dayOfWeek,
    peakDay: peakDay.orders > 0 ? peakDay : null,
    hourlyTraffic,
    peakHour: peakHour.orders > 0 ? peakHour : null,
    categoryShare,
    topProducts,
    supplierPerformance,
    ordersLog,
    orderItemsBreakdown,
  };
}

/**
 * Fetch orders from MongoDB using strict parameterized queries and compute analytics.
 */
export async function getAnalyticsData({
  scope,
  ownerId = null,
  dateRange = 'all',
  customStart = null,
  customEnd = null,
  category = 'all',
  supplierId = 'all',
} = {}) {
  const query = { status: { $ne: 'Cancelled' } };

  if (scope === 'supplier') {
    if (!ownerId || !mongoose.Types.ObjectId.isValid(ownerId)) {
      throw new Error('Valid supplier ownerId is required for supplier analytics');
    }
    query.ownerId = new mongoose.Types.ObjectId(ownerId);
  } else if (scope === 'admin' && supplierId && supplierId !== 'all') {
    if (mongoose.Types.ObjectId.isValid(supplierId)) {
      query.ownerId = new mongoose.Types.ObjectId(supplierId);
    }
  }

  const startDate = resolveDateRangeStart(dateRange, new Date(), customStart);
  const endDate =
    dateRange === 'custom' && customEnd && !Number.isNaN(new Date(customEnd).getTime())
      ? new Date(customEnd)
      : null;
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = startDate;
    if (endDate) query.createdAt.$lte = endDate;
  }

  if (category && category !== 'all') {
    query['items.materialType'] = String(category);
  }

  const [orders, owners] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).lean(),
    scope === 'admin'
      ? Owner.find({}, { _id: 1, storeName: 1, city: 1 }).lean()
      : Owner.find({ _id: query.ownerId }, { _id: 1, storeName: 1, city: 1 }).lean(),
  ]);

  const supplierMap = {};
  for (const o of owners) {
    supplierMap[String(o._id)] = {
      storeName: o.storeName,
      city: o.city,
    };
  }

  const analytics = aggregateAnalyticsFromOrders(orders, {
    scope,
    supplierMap,
    dateRange,
    customStart,
    customEnd,
    category,
    supplierId: scope === 'admin' ? supplierId : 'all',
  });

  if (scope === 'admin') {
    analytics.suppliers = owners.map((o) => ({
      _id: String(o._id),
      storeName: o.storeName,
      city: o.city,
    }));
  }

  return analytics;
}
