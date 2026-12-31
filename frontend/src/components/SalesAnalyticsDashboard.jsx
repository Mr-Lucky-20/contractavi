import React, { useState, useEffect, useCallback } from 'react';
import {
  TrendingUp,
  IndianRupee,
  ShoppingBag,
  Users,
  Download,
  RefreshCw,
  Clock,
  Calendar,
  Award,
  Layers,
  Filter,
  AlertCircle,
  CheckCircle2,
  BarChart3,
} from 'lucide-react';
import api from '../services/api';

const PALETTE = {
  orange: '#EA580C',
  navy: '#163A5F',
  teal: '#0F766E',
  amber: '#D97706',
  slate: '#64748B',
  rose: '#E11D48',
};

const DONUT_COLORS = [
  PALETTE.orange,
  PALETTE.navy,
  PALETTE.teal,
  PALETTE.amber,
  PALETTE.slate,
];

const formatINR = (val) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(val) || 0);

const formatCompactINR = (val) => {
  const num = Number(val) || 0;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
  return `₹${Math.round(num)}`;
};

function formatSyncClock(iso) {
  if (!iso) return '--:--:--';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--:--';
  return d.toLocaleTimeString('en-GB', { hour12: false });
}

function DonutChart({ segments, centerLabel, centerValue }) {
  const total = segments.reduce((acc, s) => acc + Math.max(0, Number(s.value) || 0), 0);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative w-40 h-40 shrink-0">
        <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="22"
          />
          {total > 0 &&
            segments.map((seg, idx) => {
              const val = Math.max(0, Number(seg.value) || 0);
              if (val === 0) return null;
              const dash = (val / total) * circumference;
              const offset = -cumulative;
              cumulative += dash;
              return (
                <circle
                  key={seg.label}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={seg.color || DONUT_COLORS[idx % DONUT_COLORS.length]}
                  strokeWidth="22"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={offset}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {centerLabel}
          </span>
          <span className="text-sm font-extrabold text-slate-950 mt-0.5">{centerValue}</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {segments.map((seg, idx) => {
          const pct = total > 0 ? ((Math.max(0, seg.value) / total) * 100).toFixed(1) : '0.0';
          return (
            <div key={seg.label} className="flex items-center justify-between text-xs border-b border-slate-100 pb-1.5 last:border-none">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: seg.color || DONUT_COLORS[idx % DONUT_COLORS.length] }}
                />
                <span className="font-semibold text-slate-800 truncate">{seg.label}</span>
                {seg.subtext && <span className="text-[11px] text-slate-400 shrink-0">{seg.subtext}</span>}
              </div>
              <div className="text-right shrink-0 pl-2">
                <span className="font-bold text-slate-900">{formatINR(seg.value)}</span>
                <span className="text-[11px] text-slate-500 ml-1.5">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const SalesAnalyticsDashboard = ({ scope = 'supplier' }) => {
  const [dateRange, setDateRange] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [category, setCategory] = useState('all');
  const [supplierId, setSupplierId] = useState('all');
  const [analytics, setAnalytics] = useState(null);
  const [syncTime, setSyncTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const getAuthHeaders = useCallback(() => {
    const tokenKey = scope === 'admin' ? 'buildplus_admin_token' : 'struct_auth_token';
    const token = localStorage.getItem(tokenKey);
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [scope]);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = scope === 'admin' ? '/analytics/admin' : '/analytics/supplier';
      const params = { dateRange, category };
      if (dateRange === 'custom') {
        if (customStart) params.startDate = new Date(customStart).toISOString();
        if (customEnd) params.endDate = new Date(customEnd).toISOString();
      }
      if (scope === 'admin' && supplierId !== 'all') {
        params.supplierId = supplierId;
      }
      const res = await api.get(endpoint, {
        params,
        headers: getAuthHeaders(),
      });
      if (res.data?.success) {
        setAnalytics(res.data.data);
        setSyncTime(res.data.sync?.lastSyncedAt || new Date().toISOString());
      } else {
        setError('Unable to load analytics data.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch analytics.');
    } finally {
      setLoading(false);
    }
  }, [scope, dateRange, customStart, customEnd, category, supplierId, getAuthHeaders]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleSyncNow = async () => {
    setSyncing(true);
    setError(null);
    try {
      const endpoint = scope === 'admin' ? '/analytics/admin/sync' : '/analytics/supplier/sync';
      const res = await api.post(endpoint, {}, { headers: getAuthHeaders() });
      if (res.data?.success) {
        setSyncTime(res.data.syncedAt);
        setToast(`Workbook synced (${res.data.orderCount} orders)`);
        setTimeout(() => setToast(null), 3000);
        await fetchAnalytics();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDownloadExcel = async () => {
    setDownloading(true);
    setError(null);
    try {
      const endpoint = scope === 'admin' ? '/export/admin/excel' : '/export/supplier/excel';
      const params = { dateRange, category };
      if (scope === 'admin' && supplierId !== 'all') {
        params.supplierId = supplierId;
      }
      const res = await api.get(endpoint, {
        params,
        headers: getAuthHeaders(),
        responseType: 'blob',
      });
      const blob = new Blob([res.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateStr = new Date().toISOString().slice(0, 10);
      a.download =
        scope === 'admin'
          ? `BuildPlus_Admin_Sales_Report_${dateStr}.xlsx`
          : `BuildPlus_Supplier_Sales_Report_${dateStr}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setToast('Excel workbook (.xlsx) downloaded with native charts.');
      setTimeout(() => setToast(null), 3500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to download Excel report.');
    } finally {
      setDownloading(false);
    }
  };

  const kpis = analytics?.kpis || {};
  const monthlySeries = analytics?.monthlySeries || [];
  const maxMonthlyVal = Math.max(
    1,
    ...monthlySeries.flatMap((m) => [m.revenue || 0, m.cost || 0, Math.abs(m.netProfit || 0)])
  );
  const dayOfWeek = analytics?.dayOfWeek || [];
  const maxDowOrders = Math.max(1, ...dayOfWeek.map((d) => d.orders || 0));
  const hourlyTraffic = analytics?.hourlyTraffic || [];
  const maxHourlyOrders = Math.max(1, ...hourlyTraffic.map((h) => h.orders || 0));
  const categoryShare = analytics?.categoryShare || [];
  const maxCatRevenue = Math.max(1, ...categoryShare.map((c) => c.revenue || 0));

  const profitSegments = analytics
    ? [
        { label: 'Net Operating Profit', value: analytics.profitBreakdown.netOperatingProfit, color: PALETTE.teal },
        { label: 'COGS / Material Cost', value: analytics.profitBreakdown.cogs, color: PALETTE.navy },
        { label: 'Tax / GST', value: analytics.profitBreakdown.taxGst, color: PALETTE.orange },
        ...(scope === 'admin'
          ? [{ label: 'Platform Commission', value: analytics.profitBreakdown.platformCommission, color: PALETTE.amber }]
          : []),
      ]
    : [];

  const paymentSegments = (analytics?.paymentMethods || []).map((p, i) => ({
    label: p.method,
    value: p.amount,
    subtext: `${p.count} orders`,
    color: DONUT_COLORS[i % DONUT_COLORS.length],
  }));

  return (
    <div className="space-y-6">
      {/* Header & Export Action Bar */}
      <div className="bg-white border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[11px] font-bold uppercase tracking-wider">
              {scope === 'admin' ? 'Platform-Wide Analytics' : 'Supplier Revenue & P&L'}
            </span>
            <span className="px-2.5 py-0.5 bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-orange-600" />
              Synced: {formatSyncClock(syncTime)}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 mt-1.5">
            {scope === 'admin'
              ? 'BUILDPLUS Master Sales Analytics & Excel Reporting'
              : 'Depot Sales Performance, P&L & Auto-Synced Excel'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live MongoDB metrics auto-synced after every checkout. Downloadable 4-sheet .xlsx with native Excel charts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSyncNow}
            disabled={syncing || loading}
            className="px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#163A5F] ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadExcel}
            disabled={downloading || loading}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{downloading ? 'Building .xlsx...' : 'Download Excel Report (.xlsx)'}</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-slate-200 p-3.5 sm:p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mr-1">
          <Filter className="w-3.5 h-3.5 text-orange-600" />
          <span>Filters:</span>
        </div>

        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="px-3 py-1.5 bg-[#FAF9F7] border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:border-orange-600"
        >
          <option value="1h">Last 1 Hour</option>
          <option value="today">Today</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="multi_month">Last 6 Months</option>
          <option value="all">All Time</option>
          <option value="custom">Custom Range...</option>
        </select>

        {dateRange === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="datetime-local"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2.5 py-1.5 bg-[#FAF9F7] border border-slate-300 text-slate-800 font-semibold focus:outline-none focus:border-orange-600"
              aria-label="Custom start date and time"
            />
            <span className="text-slate-500 font-semibold">to</span>
            <input
              type="datetime-local"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2.5 py-1.5 bg-[#FAF9F7] border border-slate-300 text-slate-800 font-semibold focus:outline-none focus:border-orange-600"
              aria-label="Custom end date and time"
            />
          </div>
        )}

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-1.5 bg-[#FAF9F7] border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:border-orange-600"
        >
          <option value="all">All Categories</option>
          <option value="Cement">Cement</option>
          <option value="Steel/Saria">Steel / Saria</option>
          <option value="Bricks">Bricks</option>
          <option value="Sand">Sand</option>
          <option value="Aggregate">Aggregate</option>
        </select>

        {scope === 'admin' && (
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className="px-3 py-1.5 bg-[#FAF9F7] border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:border-orange-600"
          >
            <option value="all">All Suppliers ({analytics?.suppliers?.length || 0})</option>
            {(analytics?.suppliers || []).map((s) => (
              <option key={s._id} value={s._id}>
                {s.storeName} ({s.city})
              </option>
            ))}
          </select>
        )}
      </div>

      {toast && (
        <div className="p-3 bg-[#FDF3EF] border border-orange-200 text-slate-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !analytics ? (
        <div className="bg-white border border-slate-200 p-12 text-center text-xs font-semibold text-slate-500">
          Loading real-time sales analytics from database...
        </div>
      ) : (
        <>
          {/* 8 Executive KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            <div className="bg-white border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Total Revenue</span>
                <IndianRupee className="w-4 h-4 text-orange-600" />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1.5">
                {formatINR(kpis.totalRevenue)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Incl. GST {formatCompactINR(kpis.taxTotal)}
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Total Cost (COGS)</span>
                <Layers className="w-4 h-4 text-[#163A5F]" />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1.5">
                {formatINR(kpis.totalCost)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Direct material & depot cost</div>
            </div>

            <div className="bg-white border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Net Profit</span>
                <TrendingUp className="w-4 h-4 text-teal-700" />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-teal-700 mt-1.5">
                {formatINR(kpis.netProfit)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">After COGS & GST</div>
            </div>

            <div className="bg-white border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Profit Margin %</span>
                <Award className="w-4 h-4 text-orange-600" />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-orange-600 mt-1.5">
                {kpis.profitMarginPct ?? 0}%
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Net operating ratio</div>
            </div>

            <div className="bg-white border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Total Orders / Invoices</span>
                <ShoppingBag className="w-4 h-4 text-[#163A5F]" />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1.5">
                {kpis.totalOrders ?? 0}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Active & fulfilled orders</div>
            </div>

            <div className="bg-white border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Avg. Order Value (AOV)</span>
                <BarChart3 className="w-4 h-4 text-orange-600" />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1.5">
                {formatINR(kpis.averageOrderValue)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Per invoice ticket</div>
            </div>

            <div className="bg-white border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Total Units Sold</span>
                <Layers className="w-4 h-4 text-[#163A5F]" />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1.5">
                {Number(kpis.totalUnitsSold || 0).toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Bags, MT, cu.ft, pieces</div>
            </div>

            <div className="bg-white border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Unique vs. Repeat</span>
                <Users className="w-4 h-4 text-orange-600" />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1.5">
                {kpis.uniqueCustomers ?? 0}{' '}
                <span className="text-sm font-bold text-slate-500">/ {kpis.repeatCustomers ?? 0} repeat</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Contractors & builders</div>
            </div>
          </div>

          {/* Row 1: Monthly P&L Clustered Column Chart + Profit Breakdown Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border border-slate-200 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-950">
                    Monthly Sales, Cost & Net Profit
                  </h3>
                  <p className="text-[11px] text-slate-500">Clustered monthly revenue, COGS and net profit</p>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#EA580C]" />
                    Revenue
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#163A5F]" />
                    COGS
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#0F766E]" />
                    Net Profit
                  </span>
                </div>
              </div>

              {monthlySeries.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">No monthly order data for selected filters.</div>
              ) : (
                <div className="overflow-x-auto">
                  <div className="min-w-[420px] h-56 flex items-end gap-4 pt-4 pb-2 border-b border-slate-200">
                    {monthlySeries.map((m) => {
                      const revH = Math.max(4, Math.round((m.revenue / maxMonthlyVal) * 165));
                      const costH = Math.max(4, Math.round((m.cost / maxMonthlyVal) * 165));
                      const profH = Math.max(4, Math.round((Math.max(0, m.netProfit) / maxMonthlyVal) * 165));
                      return (
                        <div key={m.monthKey} className="flex-1 flex flex-col items-center gap-1.5">
                          <div className="flex items-end gap-1 h-44">
                            <div
                              title={`Revenue: ${formatINR(m.revenue)}`}
                              className="w-3.5 sm:w-4 bg-[#EA580C] rounded-t-sm"
                              style={{ height: `${revH}px` }}
                            />
                            <div
                              title={`COGS: ${formatINR(m.cost)}`}
                              className="w-3.5 sm:w-4 bg-[#163A5F] rounded-t-sm"
                              style={{ height: `${costH}px` }}
                            />
                            <div
                              title={`Net Profit: ${formatINR(m.netProfit)}`}
                              className="w-3.5 sm:w-4 bg-[#0F766E] rounded-t-sm"
                              style={{ height: `${profH}px` }}
                            />
                          </div>
                          <span className="text-[11px] font-bold text-slate-700">{m.label}</span>
                          <span className="text-[10px] text-slate-400">{formatCompactINR(m.revenue)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 p-5">
              <div className="mb-4">
                <h3 className="text-sm font-extrabold text-slate-950">
                  Profit vs. Cost vs. Tax Breakdown
                </h3>
                <p className="text-[11px] text-slate-500">
                  {scope === 'admin'
                    ? 'Net operating profit, COGS, GST and platform commission'
                    : 'Net operating profit, COGS and GST split'}
                </p>
              </div>
              <DonutChart
                segments={profitSegments}
                centerLabel="Gross Total"
                centerValue={formatCompactINR(kpis.totalRevenue)}
              />
            </div>
          </div>

          {/* Row 2: Payment Method Ratio + Day-of-Week Pattern */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white border border-slate-200 p-5">
              <div className="mb-4">
                <h3 className="text-sm font-extrabold text-slate-950">Payment Method Ratio</h3>
                <p className="text-[11px] text-slate-500">UPI, Cash, Card, Bank Transfer & Credit share</p>
              </div>
              <DonutChart
                segments={paymentSegments}
                centerLabel="Orders"
                centerValue={`${kpis.totalOrders ?? 0}`}
              />
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-950 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-orange-600" />
                    <span>Day-of-Week Order Pattern</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">Mon–Sun customer orders, revenue and traffic share %</p>
                </div>
                {analytics?.peakDay && (
                  <span className="px-2.5 py-1 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[11px] font-bold">
                    Peak Day: {analytics.peakDay.day} ({analytics.peakDay.orders} orders • {analytics.peakDay.sharePct}%)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-7 gap-2 h-48 items-end pt-4 pb-2 border-b border-slate-200">
                {dayOfWeek.map((d) => {
                  const hPx = d.orders > 0 ? Math.max(10, Math.round((d.orders / maxDowOrders) * 120)) : 4;
                  return (
                    <div key={d.shortDay} className="flex flex-col items-center gap-1">
                      <span className="text-[10px] font-bold text-slate-700">{d.orders}</span>
                      <div
                        title={`${d.day}: ${d.orders} orders, ${d.customers} customers, ${formatINR(d.revenue)} (${d.sharePct}%)`}
                        className={`w-full max-w-[36px] rounded-t-sm transition-all ${
                          d.isPeak ? 'bg-[#EA580C]' : 'bg-[#163A5F]'
                        }`}
                        style={{ height: `${hPx}px` }}
                      />
                      <span className={`text-[11px] font-bold ${d.isPeak ? 'text-orange-600' : 'text-slate-700'}`}>
                        {d.shortDay}
                      </span>
                      <span className="text-[10px] text-slate-400">{d.sharePct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 3: Hourly Rush Traffic + Category Sales Share */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border border-slate-200 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-950 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-orange-600" />
                    <span>Hourly Rush Traffic (08:00 – 22:00)</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">Operating-hour order histogram highlighting peak rush</p>
                </div>
                {analytics?.peakHour && (
                  <span className="px-2.5 py-1 bg-[#FDF3EF] border border-orange-200 text-orange-700 text-[11px] font-bold">
                    Peak Rush: {analytics.peakHour.label} ({analytics.peakHour.orders} orders)
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[480px] h-44 flex items-end gap-1.5 pt-4 pb-2 border-b border-slate-200">
                  {hourlyTraffic.map((h) => {
                    const hPx = h.orders > 0 ? Math.max(8, Math.round((h.orders / maxHourlyOrders) * 115)) : 3;
                    return (
                      <div key={h.hour} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-[9px] font-bold text-slate-500">
                          {h.orders > 0 ? h.orders : ''}
                        </span>
                        <div
                          title={`${h.label}: ${h.orders} orders • ${formatINR(h.revenue)}`}
                          className={`w-full rounded-t-sm ${h.isPeak ? 'bg-[#EA580C]' : 'bg-[#163A5F]'}`}
                          style={{ height: `${hPx}px` }}
                        />
                        <span className={`text-[9px] font-bold ${h.isPeak ? 'text-orange-600' : 'text-slate-500'}`}>
                          {String(h.hour).padStart(2, '0')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 p-5">
              <div className="mb-4">
                <h3 className="text-sm font-extrabold text-slate-950">Category Sales Share</h3>
                <p className="text-[11px] text-slate-500">Material classes ordered most by contractors</p>
              </div>
              {categoryShare.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">No category data yet.</div>
              ) : (
                <div className="space-y-3">
                  {categoryShare.map((c, idx) => {
                    const widthPct = Math.max(4, Math.round((c.revenue / maxCatRevenue) * 100));
                    return (
                      <div key={c.category} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">{c.category}</span>
                          <span className="text-slate-600 font-semibold">
                            {formatINR(c.revenue)} ({c.sharePct}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 overflow-hidden">
                          <div
                            className="h-full"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length],
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Top 10 Most Purchased Products */}
          <div className="bg-white border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-950">Top 10 Most Purchased Products</h3>
                <p className="text-[11px] text-slate-500">Ranked by revenue, units sold, and net profit</p>
              </div>
            </div>

            {(!analytics?.topProducts || analytics.topProducts.length === 0) ? (
              <div className="py-8 text-center text-xs text-slate-400">No purchased products recorded for this filter.</div>
            ) : (
              <div className="space-y-2.5">
                {analytics.topProducts.map((tp) => (
                  <div
                    key={`${tp.rank}-${tp.name}`}
                    className="grid grid-cols-1 md:grid-cols-12 items-center gap-2 p-2.5 bg-[#FAF9F7] border border-slate-200 text-xs"
                  >
                    <div className="md:col-span-4 flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 bg-[#163A5F] text-white font-extrabold text-[11px] flex items-center justify-center shrink-0">
                        {tp.rank}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{tp.name}</div>
                        <div className="text-[10px] text-slate-500">{tp.category}</div>
                      </div>
                    </div>

                    <div className="md:col-span-4">
                      <div className="w-full h-2.5 bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-[#EA580C]"
                          style={{ width: `${Math.max(4, tp.shareOfMaxPct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-4 text-right">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Units</span>
                        <span className="font-bold text-slate-800">{tp.unitsSold} {tp.unit}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Revenue</span>
                        <span className="font-bold text-slate-950">{formatINR(tp.revenue)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Net Profit</span>
                        <span className="font-bold text-teal-700">{formatINR(tp.netProfit)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Admin-Only Supplier Performance Comparison Table */}
          {scope === 'admin' && (
            <div className="bg-white border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-200 bg-[#FAF9F7] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-950">Supplier Performance Comparison</h3>
                  <p className="text-[11px] text-slate-500">Cross-depot revenue, COGS, net profit and margin %</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4 font-bold">Supplier Depot</th>
                      <th className="py-3 px-4 font-bold">City</th>
                      <th className="py-3 px-4 font-bold text-right">Orders</th>
                      <th className="py-3 px-4 font-bold text-right">Units</th>
                      <th className="py-3 px-4 font-bold text-right">Revenue</th>
                      <th className="py-3 px-4 font-bold text-right">COGS</th>
                      <th className="py-3 px-4 font-bold text-right">Net Profit</th>
                      <th className="py-3 px-4 font-bold text-right">Margin %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(analytics?.supplierPerformance || []).length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-8 text-center text-slate-400">
                          No supplier order activity for selected filters.
                        </td>
                      </tr>
                    ) : (
                      analytics.supplierPerformance.map((sp) => (
                        <tr key={sp.ownerId} className="hover:bg-[#FAF9F7]">
                          <td className="py-3 px-4 font-bold text-slate-900">{sp.storeName}</td>
                          <td className="py-3 px-4 text-slate-600">{sp.city}</td>
                          <td className="py-3 px-4 text-right font-semibold">{sp.orders}</td>
                          <td className="py-3 px-4 text-right">{sp.unitsSold}</td>
                          <td className="py-3 px-4 text-right font-bold text-slate-900">{formatINR(sp.revenue)}</td>
                          <td className="py-3 px-4 text-right text-slate-600">{formatINR(sp.cost)}</td>
                          <td className="py-3 px-4 text-right font-bold text-teal-700">{formatINR(sp.netProfit)}</td>
                          <td className="py-3 px-4 text-right font-bold text-orange-600">{sp.marginPct}%</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SalesAnalyticsDashboard;
