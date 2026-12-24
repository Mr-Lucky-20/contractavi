import JSZip from 'jszip';
import mongoose from 'mongoose';
import { ReportSync } from '../models/ReportSync.js';
import { getAnalyticsData } from './analyticsService.js';

const FORMULA_INJECTION_REGEX = /^[=+\-@\t\r]/;

/**
 * Prevent Excel formula injection (DDE / CSV / XLSX) by prefixing dangerous leading chars with `'`.
 */
export function sanitizeExcelString(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (FORMULA_INJECTION_REGEX.test(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Escape XML special characters and strip invalid XML 1.0 control characters.
 */
export function escapeXml(value) {
  const safe = sanitizeExcelString(value).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
  return safe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colLetter(colIdx0) {
  let n = colIdx0 + 1;
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

function cellRef(colIdx0, rowNum1) {
  return `${colLetter(colIdx0)}${rowNum1}`;
}

/**
 * Build OpenXML worksheet XML from a 2D array of cell specs:
 * cell spec can be primitive or { v, t?: 's'|'n', s?: styleIdx }
 */
function buildWorksheetXml(rows, { colWidths = [], drawingRid = null } = {}) {
  const colsXml =
    colWidths.length > 0
      ? `<cols>${colWidths
          .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
          .join('')}</cols>`
      : '';

  const rowXmls = rows
    .map((row, rIdx) => {
      const rNum = rIdx + 1;
      if (!row || row.length === 0) return '';
      const cells = row
        .map((cell, cIdx) => {
          if (cell === null || cell === undefined) return '';
          const spec = typeof cell === 'object' && cell !== null && !Array.isArray(cell) ? cell : { v: cell };
          const ref = cellRef(cIdx, rNum);
          const styleAttr = spec.s != null ? ` s="${spec.s}"` : '';
          if (typeof spec.v === 'number' && Number.isFinite(spec.v)) {
            return `<c r="${ref}"${styleAttr}><v>${spec.v}</v></c>`;
          }
          const text = escapeXml(spec.v ?? '');
          return `<c r="${ref}" t="inlineStr"${styleAttr}><is><t xml:space="preserve">${text}</t></is></c>`;
        })
        .filter(Boolean)
        .join('');
      return `<row r="${rNum}">${cells}</row>`;
    })
    .filter(Boolean)
    .join('');

  const drawingTag = drawingRid ? `<drawing r:id="${drawingRid}"/>` : '';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  ${colsXml}
  <sheetData>${rowXmls}</sheetData>
  ${drawingTag}
</worksheet>`;
}

/**
 * Build OpenXML Pie Chart XML referencing a category range and single value range.
 */
function buildPieChartXml({ title, sheetName, catRange, valRange }) {
  const qSheet = `'${escapeXml(sheetName)}'`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <c:chart>
    <c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr sz="1100" b="1"/><a:t>${escapeXml(title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>
    <c:plotArea>
      <c:layout/>
      <c:pieChart>
        <c:varyColors val="1"/>
        <c:ser>
          <c:idx val="0"/>
          <c:order val="0"/>
          <c:cat><c:strRef><c:f>${qSheet}!${catRange}</c:f></c:strRef></c:cat>
          <c:val><c:numRef><c:f>${qSheet}!${valRange}</c:f></c:numRef></c:val>
        </c:ser>
        <c:dLbls><c:showPercent val="1"/><c:showVal val="0"/><c:showCatName val="0"/></c:dLbls>
      </c:pieChart>
    </c:plotArea>
    <c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend>
    <c:plotVisOnly val="1"/>
  </c:chart>
</c:chartSpace>`;
}

/**
 * Build OpenXML Bar/Column Chart XML supporting 1+ series and vertical ('col') or horizontal ('bar').
 */
function buildBarChartXml({ title, sheetName, catRange, series, barDir = 'col' }) {
  const qSheet = `'${escapeXml(sheetName)}'`;
  const colors = ['EA580C', '163A5F', '0F766E', 'D97706'];

  const serXml = series
    .map((s, idx) => {
      const color = colors[idx % colors.length];
      return `<c:ser>
        <c:idx val="${idx}"/>
        <c:order val="${idx}"/>
        <c:tx><c:v>${escapeXml(s.name)}</c:v></c:tx>
        <c:spPr><a:solidFill><a:srgbClr val="${color}"/></a:solidFill></c:spPr>
        <c:cat><c:strRef><c:f>${qSheet}!${catRange}</c:f></c:strRef></c:cat>
        <c:val><c:numRef><c:f>${qSheet}!${s.valRange}</c:f></c:numRef></c:val>
      </c:ser>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <c:chart>
    <c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr sz="1100" b="1"/><a:t>${escapeXml(title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>
    <c:plotArea>
      <c:layout/>
      <c:barChart>
        <c:barDir val="${barDir}"/>
        <c:grouping val="clustered"/>
        <c:varyColors val="0"/>
        ${serXml}
        <c:axId val="1001"/>
        <c:axId val="1002"/>
      </c:barChart>
      <c:catAx>
        <c:axId val="1001"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/>
        <c:axPos val="${barDir === 'bar' ? 'l' : 'b'}"/><c:crossAx val="1002"/>
      </c:catAx>
      <c:valAx>
        <c:axId val="1002"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/>
        <c:axPos val="${barDir === 'bar' ? 'b' : 'l'}"/><c:crossAx val="1001"/>
      </c:valAx>
    </c:plotArea>
    <c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend>
    <c:plotVisOnly val="1"/>
  </c:chart>
</c:chartSpace>`;
}

function buildDrawingXml(anchors) {
  const anchorXml = anchors
    .map(
      (a, idx) => `<xdr:twoCellAnchor>
    <xdr:from><xdr:col>${a.fromCol}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${a.fromRow}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>
    <xdr:to><xdr:col>${a.toCol}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${a.toRow}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>
    <xdr:graphicFrame macro="">
      <xdr:nvGraphicFramePr>
        <xdr:cNvPr id="${idx + 2}" name="${escapeXml(a.name)}"/>
        <xdr:cNvGraphicFramePr/>
      </xdr:nvGraphicFramePr>
      <xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm>
      <a:graphic>
        <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart">
          <c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId${idx + 1}"/>
        </a:graphicData>
      </a:graphic>
    </xdr:graphicFrame>
    <xdr:clientData/>
  </xdr:twoCellAnchor>`
    )
    .join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  ${anchorXml}
</xdr:wsDr>`;
}

function buildStylesXml() {
  // Style IDs:
  // 0: Default
  // 1: Navy Header (White Bold on #163A5F)
  // 2: Title Banner (Bold 14pt Navy)
  // 3: Section Subheader (Bold on #FDF3EF)
  // 4: Currency (#,##0.00)
  // 5: Bold Currency
  // 6: Integer (#,##0)
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="2">
    <numFmt numFmtId="164" formatCode="#,##0.00"/>
    <numFmt numFmtId="165" formatCode="#,##0"/>
  </numFmts>
  <fonts count="4">
    <font><sz val="10"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="14"/><color rgb="FF163A5F"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF163A5F"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFDF3EF"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border/>
    <border>
      <left style="thin"><color rgb="FFE2E8F0"/></left>
      <right style="thin"><color rgb="FFE2E8F0"/></right>
      <top style="thin"><color rgb="FFE2E8F0"/></top>
      <bottom style="thin"><color rgb="FFE2E8F0"/></bottom>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="7">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
    <xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
    <xf numFmtId="164" fontId="3" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
  </cellXfs>
</styleSheet>`;
}

/**
 * Generate a complete 4-sheet .xlsx Buffer with 6 native embedded OpenXML charts.
 */
export async function buildAnalyticsWorkbookBuffer(analytics, meta = {}) {
  const syncedAt = meta.syncedAt ? new Date(meta.syncedAt) : new Date();
  const entityLabel =
    analytics.scope === 'admin'
      ? 'BUILDPLUS Platform-Wide Admin Report'
      : `Supplier Report: ${meta.storeName || 'BuildPlus Depot'}`;

  // --- Sheet 1: Charts & Analytics ---
  const s1Rows = [];
  s1Rows.push([{ v: entityLabel, s: 2 }, null, null, null, null, null]);
  s1Rows.push([{ v: `Last Synced: ${syncedAt.toISOString()}`, s: 3 }]);

  // 1. Payment Method Ratio (Rows 3..8)
  const payHeaderRow = s1Rows.length + 1; // 3
  s1Rows.push([
    { v: 'Payment Method', s: 1 },
    { v: 'Amount (INR)', s: 1 },
    { v: 'Orders', s: 1 },
    { v: 'Share %', s: 1 },
  ]);
  const payRows = analytics.paymentMethods.length ? analytics.paymentMethods : [{ method: 'UPI', amount: 0, count: 0, sharePct: 0 }];
  const payStartRow = s1Rows.length + 1;
  for (const p of payRows) {
    s1Rows.push([p.method, { v: p.amount, s: 4 }, { v: p.count, s: 6 }, p.sharePct]);
  }
  const payEndRow = s1Rows.length;

  s1Rows.push([]);

  // 2. Profit vs Cost vs Tax Breakdown
  s1Rows.push([
    { v: 'Financial Component', s: 1 },
    { v: 'Amount (INR)', s: 1 },
  ]);
  const pbStartRow = s1Rows.length + 1;
  s1Rows.push(['Net Operating Profit', { v: analytics.profitBreakdown.netOperatingProfit, s: 4 }]);
  s1Rows.push(['COGS / Material Cost', { v: analytics.profitBreakdown.cogs, s: 4 }]);
  s1Rows.push(['Tax / GST', { v: analytics.profitBreakdown.taxGst, s: 4 }]);
  if (analytics.scope === 'admin') {
    s1Rows.push(['Platform Commission', { v: analytics.profitBreakdown.platformCommission, s: 4 }]);
  }
  const pbEndRow = s1Rows.length;

  s1Rows.push([]);

  // 3. Monthly Sales, Cost & Net Profit
  s1Rows.push([
    { v: 'Month', s: 1 },
    { v: 'Revenue (INR)', s: 1 },
    { v: 'COGS / Cost (INR)', s: 1 },
    { v: 'Net Profit (INR)', s: 1 },
    { v: 'Orders', s: 1 },
  ]);
  const monRows = analytics.monthlySeries.length
    ? analytics.monthlySeries
    : [{ label: 'Current', revenue: 0, cost: 0, netProfit: 0, orders: 0 }];
  const monStartRow = s1Rows.length + 1;
  for (const m of monRows) {
    s1Rows.push([m.label, { v: m.revenue, s: 4 }, { v: m.cost, s: 4 }, { v: m.netProfit, s: 4 }, { v: m.orders, s: 6 }]);
  }
  const monEndRow = s1Rows.length;

  s1Rows.push([]);

  // 4. Day-of-Week Pattern
  s1Rows.push([
    { v: 'Day of Week', s: 1 },
    { v: 'Orders', s: 1 },
    { v: 'Customers', s: 1 },
    { v: 'Revenue (INR)', s: 1 },
    { v: 'Share %', s: 1 },
  ]);
  const dowStartRow = s1Rows.length + 1;
  for (const d of analytics.dayOfWeek) {
    s1Rows.push([
      d.isPeak ? `${d.shortDay} (Peak)` : d.shortDay,
      { v: d.orders, s: 6 },
      { v: d.customers, s: 6 },
      { v: d.revenue, s: 4 },
      d.sharePct,
    ]);
  }
  const dowEndRow = s1Rows.length;

  s1Rows.push([]);

  // 5. Hourly Rush Traffic
  s1Rows.push([
    { v: 'Hour Window', s: 1 },
    { v: 'Orders', s: 1 },
    { v: 'Revenue (INR)', s: 1 },
  ]);
  const hrStartRow = s1Rows.length + 1;
  for (const h of analytics.hourlyTraffic) {
    s1Rows.push([h.isPeak ? `${h.label} (Peak)` : h.label, { v: h.orders, s: 6 }, { v: h.revenue, s: 4 }]);
  }
  const hrEndRow = s1Rows.length;

  s1Rows.push([]);

  // 6. Category Sales Share
  s1Rows.push([
    { v: 'Category', s: 1 },
    { v: 'Revenue (INR)', s: 1 },
    { v: 'Units Sold', s: 1 },
    { v: 'Share %', s: 1 },
  ]);
  const catRows = analytics.categoryShare.length
    ? analytics.categoryShare
    : [{ category: 'Cement', revenue: 0, units: 0, sharePct: 0 }];
  const catStartRow = s1Rows.length + 1;
  for (const c of catRows) {
    s1Rows.push([c.category, { v: c.revenue, s: 4 }, { v: c.units, s: 6 }, c.sharePct]);
  }
  const catEndRow = s1Rows.length;

  s1Rows.push([]);

  // 7. Top 10 Products with Visual Progress Bars
  s1Rows.push([
    { v: 'Rank', s: 1 },
    { v: 'Product Name', s: 1 },
    { v: 'Category', s: 1 },
    { v: 'Units Sold', s: 1 },
    { v: 'Revenue (INR)', s: 1 },
    { v: 'Demand Progress Bar', s: 1 },
  ]);
  if (analytics.topProducts.length === 0) {
    s1Rows.push([1, 'No products sold yet', '-', { v: 0, s: 6 }, { v: 0, s: 4 }, '░░░░░░░░░░ 0%']);
  } else {
    for (const tp of analytics.topProducts) {
      const filled = Math.max(1, Math.round((tp.shareOfMaxPct || 0) / 10));
      const bar = `${'█'.repeat(filled)}${'░'.repeat(Math.max(0, 10 - filled))} ${tp.shareOfMaxPct}%`;
      s1Rows.push([
        { v: tp.rank, s: 6 },
        tp.name,
        tp.category,
        { v: tp.unitsSold, s: 6 },
        { v: tp.revenue, s: 4 },
        bar,
      ]);
    }
  }

  // --- Sheet 2: Executive Dashboard ---
  const k = analytics.kpis;
  const s2Rows = [
    [{ v: entityLabel, s: 2 }],
    [{ v: `Synced Timestamp: ${syncedAt.toISOString()}`, s: 3 }, { v: `Scope: ${analytics.scope.toUpperCase()}`, s: 3 }],
    [],
    [{ v: 'Executive KPI', s: 1 }, { v: 'Value', s: 1 }],
    ['Total Revenue (INR)', { v: k.totalRevenue, s: 5 }],
    ['Total Cost / COGS (INR)', { v: k.totalCost, s: 4 }],
    ['Net Profit (INR)', { v: k.netProfit, s: 5 }],
    ['Profit Margin %', `${k.profitMarginPct}%`],
    ['Total Orders / Invoices', { v: k.totalOrders, s: 6 }],
    ['Average Order Value (INR)', { v: k.averageOrderValue, s: 4 }],
    ['Total Units Sold', { v: k.totalUnitsSold, s: 6 }],
    ['Unique Customers', { v: k.uniqueCustomers, s: 6 }],
    ['Repeat Customers', { v: k.repeatCustomers, s: 6 }],
    ['Total Tax / GST (INR)', { v: k.taxTotal, s: 4 }],
    ...(analytics.scope === 'admin' ? [['Platform Commission (INR)', { v: k.platformCommission, s: 4 }]] : []),
    [],
    [{ v: 'Payment Method Summary', s: 1 }, { v: 'Orders', s: 1 }, { v: 'Amount (INR)', s: 1 }, { v: 'Share %', s: 1 }],
    ...analytics.paymentMethods.map((p) => [p.method, { v: p.count, s: 6 }, { v: p.amount, s: 4 }, `${p.sharePct}%`]),
  ];

  // --- Sheet 3: Orders & Invoices Log ---
  const s3Header = [
    { v: 'Invoice ID', s: 1 },
    { v: 'Date / Time', s: 1 },
    { v: 'Customer', s: 1 },
    ...(analytics.scope === 'admin' ? [{ v: 'Supplier', s: 1 }] : []),
    { v: 'Items Count', s: 1 },
    { v: 'Subtotal', s: 1 },
    { v: 'Discount', s: 1 },
    { v: 'Tax', s: 1 },
    { v: 'Grand Total', s: 1 },
    { v: 'Total Cost', s: 1 },
    { v: 'Net Profit', s: 1 },
    { v: 'Payment Mode', s: 1 },
    { v: 'Status', s: 1 },
  ];
  const s3Rows = [
    s3Header,
    ...analytics.ordersLog.map((o) => [
      o.invoiceId,
      o.dateTime,
      o.customerName,
      ...(analytics.scope === 'admin' ? [o.supplierName] : []),
      { v: o.itemsCount, s: 6 },
      { v: o.subtotal, s: 4 },
      { v: o.discount, s: 4 },
      { v: o.tax, s: 4 },
      { v: o.grandTotal, s: 5 },
      { v: o.totalCost, s: 4 },
      { v: o.netProfit, s: 4 },
      o.paymentMethod,
      o.status,
    ]),
  ];

  // --- Sheet 4: Order Items Breakdown ---
  const s4Rows = [
    [
      { v: 'Invoice ID', s: 1 },
      { v: 'Date / Time', s: 1 },
      { v: 'Product Name', s: 1 },
      { v: 'Category', s: 1 },
      { v: 'Qty', s: 1 },
      { v: 'Unit', s: 1 },
      { v: 'Unit Cost', s: 1 },
      { v: 'Unit Price', s: 1 },
      { v: 'Line Cost', s: 1 },
      { v: 'Line Revenue', s: 1 },
      { v: 'Net Profit', s: 1 },
      { v: 'Payment Mode', s: 1 },
    ],
    ...analytics.orderItemsBreakdown.map((it) => [
      it.invoiceId,
      it.dateTime,
      it.productName,
      it.category,
      { v: it.qty, s: 6 },
      it.unit,
      { v: it.unitCost, s: 4 },
      { v: it.unitPrice, s: 4 },
      { v: it.lineCost, s: 4 },
      { v: it.lineRevenue, s: 4 },
      { v: it.netProfit, s: 4 },
      it.paymentMethod,
    ]),
  ];

  // Build 6 Native OpenXML Charts
  const sheet1Name = 'Charts & Analytics';
  const chart1 = buildPieChartXml({
    title: 'Payment Method Ratio',
    sheetName: sheet1Name,
    catRange: `$A$${payStartRow}:$A$${payEndRow}`,
    valRange: `$B$${payStartRow}:$B$${payEndRow}`,
  });
  const chart2 = buildPieChartXml({
    title: 'Profit vs. Cost vs. Tax Breakdown',
    sheetName: sheet1Name,
    catRange: `$A$${pbStartRow}:$A$${pbEndRow}`,
    valRange: `$B$${pbStartRow}:$B$${pbEndRow}`,
  });
  const chart3 = buildBarChartXml({
    title: 'Monthly Sales, Cost & Net Profit',
    sheetName: sheet1Name,
    catRange: `$A$${monStartRow}:$A$${monEndRow}`,
    series: [
      { name: 'Revenue', valRange: `$B$${monStartRow}:$B$${monEndRow}` },
      { name: 'COGS / Cost', valRange: `$C$${monStartRow}:$C$${monEndRow}` },
      { name: 'Net Profit', valRange: `$D$${monStartRow}:$D$${monEndRow}` },
    ],
    barDir: 'col',
  });
  const chart4 = buildBarChartXml({
    title: 'Day-of-Week Order Traffic',
    sheetName: sheet1Name,
    catRange: `$A$${dowStartRow}:$A$${dowEndRow}`,
    series: [{ name: 'Orders', valRange: `$B$${dowStartRow}:$B$${dowEndRow}` }],
    barDir: 'col',
  });
  const chart5 = buildBarChartXml({
    title: 'Hourly Rush Traffic (08:00-22:00)',
    sheetName: sheet1Name,
    catRange: `$A$${hrStartRow}:$A$${hrEndRow}`,
    series: [{ name: 'Orders', valRange: `$B$${hrStartRow}:$B$${hrEndRow}` }],
    barDir: 'col',
  });
  const chart6 = buildBarChartXml({
    title: 'Category Sales Share',
    sheetName: sheet1Name,
    catRange: `$A$${catStartRow}:$A$${catEndRow}`,
    series: [{ name: 'Revenue (INR)', valRange: `$B$${catStartRow}:$B$${catEndRow}` }],
    barDir: 'bar',
  });

  const drawingXml = buildDrawingXml([
    { name: 'Payment Method Ratio', fromCol: 7, fromRow: 1, toCol: 13, toRow: 15 },
    { name: 'Profit vs Cost vs Tax', fromCol: 14, fromRow: 1, toCol: 20, toRow: 15 },
    { name: 'Monthly Sales & Net Profit', fromCol: 7, fromRow: 16, toCol: 20, toRow: 31 },
    { name: 'Day of Week Traffic', fromCol: 7, fromRow: 32, toCol: 13, toRow: 46 },
    { name: 'Hourly Rush Traffic', fromCol: 14, fromRow: 32, toCol: 20, toRow: 46 },
    { name: 'Category Sales Share', fromCol: 7, fromRow: 47, toCol: 20, toRow: 62 },
  ]);

  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet4.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>
  <Override PartName="/xl/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>
  <Override PartName="/xl/charts/chart2.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>
  <Override PartName="/xl/charts/chart3.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>
  <Override PartName="/xl/charts/chart4.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>
  <Override PartName="/xl/charts/chart5.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>
  <Override PartName="/xl/charts/chart6.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  );

  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Charts &amp; Analytics" sheetId="1" r:id="rId1"/>
    <sheet name="Executive Dashboard" sheetId="2" r:id="rId2"/>
    <sheet name="Orders &amp; Invoices Log" sheetId="3" r:id="rId3"/>
    <sheet name="Order Items Breakdown" sheetId="4" r:id="rId4"/>
  </sheets>
</workbook>`
  );

  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet4.xml"/>
  <Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
  );

  zip.file('xl/styles.xml', buildStylesXml());
  zip.file(
    'xl/worksheets/sheet1.xml',
    buildWorksheetXml(s1Rows, { colWidths: [24, 18, 16, 16, 18, 22], drawingRid: 'rId1' })
  );
  zip.file(
    'xl/worksheets/_rels/sheet1.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>
</Relationships>`
  );

  zip.file('xl/worksheets/sheet2.xml', buildWorksheetXml(s2Rows, { colWidths: [32, 22, 18, 14] }));
  zip.file(
    'xl/worksheets/sheet3.xml',
    buildWorksheetXml(s3Rows, { colWidths: [14, 24, 24, 24, 12, 14, 12, 12, 16, 14, 14, 16, 14] })
  );
  zip.file(
    'xl/worksheets/sheet4.xml',
    buildWorksheetXml(s4Rows, { colWidths: [14, 24, 28, 16, 10, 14, 12, 12, 14, 14, 14, 16] })
  );

  zip.file('xl/drawings/drawing1.xml', drawingXml);
  zip.file(
    'xl/drawings/_rels/drawing1.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart3.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart4.xml"/>
  <Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart5.xml"/>
  <Relationship Id="rId6" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart6.xml"/>
</Relationships>`
  );

  zip.file('xl/charts/chart1.xml', chart1);
  zip.file('xl/charts/chart2.xml', chart2);
  zip.file('xl/charts/chart3.xml', chart3);
  zip.file('xl/charts/chart4.xml', chart4);
  zip.file('xl/charts/chart5.xml', chart5);
  zip.file('xl/charts/chart6.xml', chart6);

  // Silence unused payHeaderRow lint if any
  void payHeaderRow;

  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

/**
 * Sync workbook in MongoDB ReportSync (safe for Render ephemeral filesystems).
 */
export async function syncAnalyticsWorkbook({
  scope,
  ownerId = null,
  dateRange = 'all',
  category = 'all',
  supplierId = 'all',
  storeName = '',
} = {}) {
  const analytics = await getAnalyticsData({ scope, ownerId, dateRange, category, supplierId });
  const syncedAt = new Date();

  const resolvedStoreName =
    storeName ||
    (scope === 'supplier' && ownerId && analytics.ordersLog[0]?.supplierName) ||
    'BuildPlus Depot';

  const buffer = await buildAnalyticsWorkbookBuffer(analytics, {
    syncedAt,
    storeName: resolvedStoreName,
  });

  const filterKey = {
    scope,
    ownerId: scope === 'supplier' && ownerId ? new mongoose.Types.ObjectId(ownerId) : null,
  };

  // Only persist base64 cache for unfiltered 'all' report so auto-sync always reflects full live state
  if (dateRange === 'all' && category === 'all' && (!supplierId || supplierId === 'all')) {
    await ReportSync.findOneAndUpdate(
      filterKey,
      {
        $set: {
          lastSyncedAt: syncedAt,
          orderCount: analytics.kpis.totalOrders,
          totalRevenue: analytics.kpis.totalRevenue,
          xlsxBase64: buffer.toString('base64'),
        },
      },
      { upsert: true, new: true }
    );
  }

  return {
    buffer,
    syncedAt,
    orderCount: analytics.kpis.totalOrders,
    totalRevenue: analytics.kpis.totalRevenue,
  };
}

/**
 * Get latest sync metadata for UI ("Synced: HH:MM:SS").
 */
export async function getLastSyncStatus({ scope, ownerId = null }) {
  const filterKey = {
    scope,
    ownerId: scope === 'supplier' && ownerId ? new mongoose.Types.ObjectId(ownerId) : null,
  };
  const doc = await ReportSync.findOne(filterKey, { lastSyncedAt: 1, orderCount: 1, totalRevenue: 1 }).lean();
  return doc || null;
}

/**
 * Non-blocking post-checkout sync hook for Admin + affected Supplier.
 */
export function triggerOrderWorkbookSync(ownerId) {
  setImmediate(async () => {
    try {
      const tasks = [syncAnalyticsWorkbook({ scope: 'admin' })];
      if (ownerId && mongoose.Types.ObjectId.isValid(ownerId)) {
        tasks.push(syncAnalyticsWorkbook({ scope: 'supplier', ownerId }));
      }
      await Promise.allSettled(tasks);
    } catch (err) {
      console.error('Background workbook sync error:', err.message);
    }
  });
}
