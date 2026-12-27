import { expect, it } from 'vitest';
import type { QuotationSummary } from '../../../api/quotationsApi';
import { dashboardMetrics } from './dashboardMetrics';

const q = (over: Partial<QuotationSummary>): QuotationSummary => ({
  quotationId: 1, quotationNumber: 'COT-1', eventCustomerId: null, customerName: 'X', createdDate: '2026-12-10',
  eventDate: null, total: 100, deposit: 50, remainingBalance: 50, status: 'draft',
  versionNumber: 1, agreedTotal: 100, paidAmount: 0, balanceDue: 100, paymentStatus: 'pending', ...over,
});

it('counts and sums only what each metric means', () => {
  const m = dashboardMetrics([
    q({ quotationId: 1, status: 'accepted', total: 0.1 }),
    q({ quotationId: 2, status: 'reserved', total: 0.2, balanceDue: 40 }),
    q({ quotationId: 3, status: 'sent', createdDate: '2026-11-30' }),
    q({ quotationId: 4, status: 'reserved', createdDate: '2025-12-10', total: 999, balanceDue: 60 }),
    q({ quotationId: 5, status: 'rejected', total: 500 }),
  ], '2026-12-26');
  expect(m).toMatchObject({ createdThisMonth: 3, awaitingReply: 1, wonThisMonth: 0.3, balanceDue: 100 });
});

it('lists upcoming confirmed events from today on, soonest first', () => {
  const m = dashboardMetrics([
    q({ quotationId: 1, status: 'reserved', eventDate: '2027-01-05' }),
    q({ quotationId: 2, status: 'accepted', eventDate: '2026-12-26' }),
    q({ quotationId: 3, status: 'reserved', eventDate: '2026-12-25' }),
    q({ quotationId: 4, status: 'sent', eventDate: '2026-12-30' }),
  ], '2026-12-26');
  expect(m.upcoming.map(e => e.quotationId)).toEqual([2, 1]);
});
