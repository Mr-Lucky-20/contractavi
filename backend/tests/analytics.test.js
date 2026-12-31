import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import JSZip from 'jszip';

import { requireAdmin, requireAuth, getJwtSecret } from '../src/middleware/authMiddleware.js';
import { aggregateAnalyticsFromOrders } from '../src/services/analyticsService.js';
import {
  buildAnalyticsWorkbookBuffer,
  sanitizeExcelString,
  escapeXml,
} from '../src/services/excelExportService.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_only_ephemeral_secret_value_123456';
const JWT_SECRET = getJwtSecret();

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

test('Role authorization: requireAdmin blocks unauthenticated & supplier tokens, allows SUPER_ADMIN', () => {
  // 1. No token -> 401
  const resNoAuth = createMockRes();
  let nextCalled = false;
  requireAdmin({ headers: {} }, resNoAuth, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(resNoAuth.statusCode, 401);

  // 2. Supplier token (not SUPER_ADMIN) -> 403
  const supplierToken = jwt.sign({ id: '507f1f77bcf86cd799439011' }, JWT_SECRET);
  const resSupplier = createMockRes();
  requireAdmin({ headers: { authorization: `Bearer ${supplierToken}` } }, resSupplier, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(resSupplier.statusCode, 403);

  // 3. Valid SUPER_ADMIN token -> next()
  const adminToken = jwt.sign(
    { role: 'SUPER_ADMIN', isAdmin: true, username: 'admin@buildplus.cg' },
    JWT_SECRET
  );
  const reqAdmin = { headers: { authorization: `Bearer ${adminToken}` } };
  const resAdmin = createMockRes();
  requireAdmin(reqAdmin, resAdmin, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(reqAdmin.admin.role, 'SUPER_ADMIN');
});

test('Role authorization: requireAuth blocks missing bearer token with 401', async () => {
  const res = createMockRes();
  let nextCalled = false;
  await requireAuth({ headers: {} }, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
});

test('Aggregation math & role scoping: monthly P&L, peak day/hour, payment ratio, repeat customers', () => {
  const supplierA = '650000000000000000000001';
  const supplierB = '650000000000000000000002';

  const orders = [
    {
      _id: '750000000000000000000101',
      ownerId: supplierA,
      storeName: 'Bhilai Steel Depot',
      contractorName: 'Ramesh Builders',
      phone: '9826100001',
      buyerUserId: 'buyer1',
      paymentMethod: 'UPI',
      status: 'Delivered',
      createdAt: '2026-03-16T10:30:00.000Z', // Monday
      totalEstimatedAmount: 11800,
      subtotalAmount: 10000,
      discountAmount: 0,
      taxAmount: 1800,
      totalCost: 8000,
      netProfit: 2000,
      items: [
        {
          materialType: 'Cement',
          brand: 'UltraTech PPC',
          unit: 'Bag (50kg)',
          quantity: 25,
          unitPrice: 400,
          unitCost: 320,
          subtotal: 11800,
          lineCost: 8000,
          lineProfit: 2000,
        },
      ],
    },
    {
      _id: '750000000000000000000102',
      ownerId: supplierA,
      storeName: 'Bhilai Steel Depot',
      contractorName: 'Ramesh Builders',
      phone: '9826100001',
      buyerUserId: 'buyer1',
      paymentMethod: 'Cash',
      status: 'Confirmed',
      createdAt: '2026-03-16T10:45:00.000Z', // Same Monday & same hour
      totalEstimatedAmount: 5900,
      subtotalAmount: 5000,
      discountAmount: 0,
      taxAmount: 900,
      totalCost: 4000,
      netProfit: 1000,
      items: [
        {
          materialType: 'Steel/Saria',
          brand: 'SAIL Fe-550D',
          unit: 'MT',
          quantity: 1,
          unitPrice: 5900,
          unitCost: 4000,
          subtotal: 5900,
          lineCost: 4000,
          lineProfit: 1000,
        },
      ],
    },
    {
      _id: '750000000000000000000103',
      ownerId: supplierB,
      storeName: 'Raipur Sand Hub',
      contractorName: 'Suresh Infra',
      phone: '9826100002',
      buyerUserId: 'buyer2',
      paymentMethod: 'Bank Transfer',
      status: 'Delivered',
      createdAt: '2026-04-10T15:15:00.000Z', // Friday
      totalEstimatedAmount: 23600,
      subtotalAmount: 20000,
      discountAmount: 0,
      taxAmount: 3600,
      totalCost: 15000,
      netProfit: 5000,
      items: [
        {
          materialType: 'Sand',
          brand: 'River M-Sand',
          unit: 'cu.ft',
          quantity: 400,
          unitPrice: 59,
          unitCost: 37.5,
          subtotal: 23600,
          lineCost: 15000,
          lineProfit: 5000,
        },
      ],
    },
    {
      _id: '750000000000000000000104',
      ownerId: supplierA,
      storeName: 'Bhilai Steel Depot',
      contractorName: 'Cancelled Order',
      phone: '9826100003',
      paymentMethod: 'Card',
      status: 'Cancelled',
      createdAt: '2026-03-18T11:00:00.000Z',
      totalEstimatedAmount: 99999,
      items: [{ materialType: 'Bricks', brand: 'Red Bricks', unit: 'Piece', quantity: 1000, unitPrice: 10, subtotal: 10000 }],
    },
  ];

  // Admin analytics across both suppliers (excluding Cancelled order)
  const adminRes = aggregateAnalyticsFromOrders(orders, {
    scope: 'admin',
    supplierMap: {
      [supplierA]: { storeName: 'Bhilai Steel Depot', city: 'Bhilai' },
      [supplierB]: { storeName: 'Raipur Sand Hub', city: 'Raipur' },
    },
  });

  assert.equal(adminRes.kpis.totalOrders, 3);
  assert.equal(adminRes.kpis.totalRevenue, 41300);
  assert.equal(adminRes.kpis.totalCost, 27000);
  assert.equal(adminRes.kpis.netProfit, 8000);
  assert.equal(adminRes.kpis.uniqueCustomers, 2);
  assert.equal(adminRes.kpis.repeatCustomers, 1);
  assert.equal(adminRes.monthlySeries.length, 2);
  assert.equal(adminRes.supplierPerformance.length, 2);
  assert.equal(adminRes.peakDay.orders, 2);

  const upiPay = adminRes.paymentMethods.find((p) => p.method === 'UPI');
  assert.equal(upiPay.count, 1);
  assert.equal(upiPay.amount, 11800);

  // Supplier A scoped analytics (cannot see Supplier B)
  const supplierAOnly = aggregateAnalyticsFromOrders(
    orders.filter((o) => o.ownerId === supplierA),
    {
      scope: 'supplier',
      supplierMap: { [supplierA]: { storeName: 'Bhilai Steel Depot', city: 'Bhilai' } },
      supplierId: supplierB, // Attempted cross-tenant filter must be ignored for supplier scope
    }
  );
  assert.equal(supplierAOnly.kpis.totalOrders, 2);
  assert.equal(supplierAOnly.kpis.totalRevenue, 17700);
  assert.equal(supplierAOnly.supplierPerformance.length, 0);
});

test('Excel security & archive integrity: formula escaping + 4 sheets + 6 native embedded charts', async () => {
  // Formula injection escaping checks
  assert.equal(sanitizeExcelString('=CMD()'), "'=CMD()");
  assert.equal(sanitizeExcelString('+1+1'), "'+1+1");
  assert.equal(sanitizeExcelString('-100'), "'-100");
  assert.equal(sanitizeExcelString('@SUM(A1:A2)'), "'@SUM(A1:A2)");
  assert.equal(escapeXml('=A1&"<tag>"'), "&apos;=A1&amp;&quot;&lt;tag&gt;&quot;");

  const analytics = aggregateAnalyticsFromOrders(
    [
      {
        _id: '750000000000000000000201',
        ownerId: '650000000000000000000001',
        storeName: 'Bhilai Steel Depot',
        contractorName: '=HYPERLINK("http://evil.test","Click")',
        phone: '9826100001',
        paymentMethod: 'UPI',
        status: 'Delivered',
        createdAt: '2026-04-01T12:00:00.000Z',
        totalEstimatedAmount: 10000,
        items: [
          {
            materialType: 'Cement',
            brand: 'ACC +Gold <Special>',
            unit: 'Bag',
            quantity: 25,
            unitPrice: 400,
            subtotal: 10000,
          },
        ],
      },
    ],
    { scope: 'admin' }
  );

  const buffer = await buildAnalyticsWorkbookBuffer(analytics, { storeName: 'Test Depot' });
  assert.ok(Buffer.isBuffer(buffer));
  assert.ok(buffer.length > 2000);

  const zip = await JSZip.loadAsync(buffer);
  const files = Object.keys(zip.files);

  // Verify 4 sheets + drawing + 6 native charts exist inside the .xlsx archive
  assert.ok(files.includes('xl/workbook.xml'));
  assert.ok(files.includes('xl/worksheets/sheet1.xml'));
  assert.ok(files.includes('xl/worksheets/sheet2.xml'));
  assert.ok(files.includes('xl/worksheets/sheet3.xml'));
  assert.ok(files.includes('xl/worksheets/sheet4.xml'));
  assert.ok(files.includes('xl/drawings/drawing1.xml'));
  for (let i = 1; i <= 6; i += 1) {
    assert.ok(files.includes(`xl/charts/chart${i}.xml`), `Missing chart${i}.xml`);
  }

  const workbookXml = await zip.file('xl/workbook.xml').async('string');
  assert.ok(workbookXml.includes('Charts &amp; Analytics'));
  assert.ok(workbookXml.includes('Executive Dashboard'));
  assert.ok(workbookXml.includes('Orders &amp; Invoices Log'));
  assert.ok(workbookXml.includes('Order Items Breakdown'));

  // Verify formula injection was neutralized in Sheet 3
  const sheet3Xml = await zip.file('xl/worksheets/sheet3.xml').async('string');
  assert.ok(sheet3Xml.includes('&apos;=HYPERLINK('));
});
