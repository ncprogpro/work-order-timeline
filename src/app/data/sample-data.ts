import { WorkCenterDocument } from '../models/work-center.model';
import { WorkOrderDocument } from '../models/work-order.model';

/**
 * Sample work centers (5+ as required).
 * Realistic manufacturing names per spec.
 */
export const SAMPLE_WORK_CENTERS: WorkCenterDocument[] = [
  { docId: 'wc-1', docType: 'workCenter', data: { name: 'Extrusion Line A' } },
  { docId: 'wc-2', docType: 'workCenter', data: { name: 'CNC Machine 1' } },
  { docId: 'wc-3', docType: 'workCenter', data: { name: 'Assembly Station' } },
  { docId: 'wc-4', docType: 'workCenter', data: { name: 'Quality Control' } },
  { docId: 'wc-5', docType: 'workCenter', data: { name: 'Packaging Line' } },
];

/**
 * Sample work orders spread across a wide range (~18 months).
 * 15 orders, all 4 statuses, multiple non-overlapping orders per center.
 * Mix of short (1-2 week) and long (multi-month) orders so they look good
 * in Day, Week, and Month views.
 */
export const SAMPLE_WORK_ORDERS: WorkOrderDocument[] = [
  // ── Extrusion Line A ─────────────────────────────────────────────
  {
    docId: 'wo-1',
    docType: 'workOrder',
    data: {
      name: 'Extrusion Run 2025-Q1',
      workCenterId: 'wc-1',
      status: 'complete',
      startDate: '2025-03-10',
      endDate: '2025-05-20',
    },
  },
  {
    docId: 'wo-2',
    docType: 'workOrder',
    data: {
      name: 'Extrusion Run 2025-Q3',
      workCenterId: 'wc-1',
      status: 'complete',
      startDate: '2025-08-01',
      endDate: '2025-09-15',
    },
  },
  {
    docId: 'wo-3',
    docType: 'workOrder',
    data: {
      name: 'Extrusion Run 2026-Q1',
      workCenterId: 'wc-1',
      status: 'in-progress',
      startDate: '2025-12-15',
      endDate: '2026-03-01',
    },
  },
  // ── CNC Machine 1 ────────────────────────────────────────────────
  {
    docId: 'wo-4',
    docType: 'workOrder',
    data: {
      name: 'CNC Job Alpha',
      workCenterId: 'wc-2',
      status: 'complete',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
    },
  },
  {
    docId: 'wo-5',
    docType: 'workOrder',
    data: {
      name: 'CNC Job Beta',
      workCenterId: 'wc-2',
      status: 'in-progress',
      startDate: '2025-10-01',
      endDate: '2026-01-15',
    },
  },
  {
    docId: 'wo-6',
    docType: 'workOrder',
    data: {
      name: 'CNC Job Gamma',
      workCenterId: 'wc-2',
      status: 'open',
      startDate: '2026-02-20',
      endDate: '2026-05-10',
    },
  },
  // ── Assembly Station (3 non-overlapping) ──────────────────────────
  {
    docId: 'wo-7',
    docType: 'workOrder',
    data: {
      name: 'Assembly Order A',
      workCenterId: 'wc-3',
      status: 'complete',
      startDate: '2025-02-01',
      endDate: '2025-04-30',
    },
  },
  {
    docId: 'wo-8',
    docType: 'workOrder',
    data: {
      name: 'Assembly Order B',
      workCenterId: 'wc-3',
      status: 'in-progress',
      startDate: '2025-07-15',
      endDate: '2025-11-30',
    },
  },
  {
    docId: 'wo-9',
    docType: 'workOrder',
    data: {
      name: 'Assembly Order C',
      workCenterId: 'wc-3',
      status: 'open',
      startDate: '2026-01-10',
      endDate: '2026-04-20',
    },
  },
  // ── Quality Control ──────────────────────────────────────────────
  {
    docId: 'wo-10',
    docType: 'workOrder',
    data: {
      name: 'QC Inspection 2025',
      workCenterId: 'wc-4',
      status: 'complete',
      startDate: '2025-05-01',
      endDate: '2025-06-15',
    },
  },
  {
    docId: 'wo-11',
    docType: 'workOrder',
    data: {
      name: 'QC Audit Run',
      workCenterId: 'wc-4',
      status: 'blocked',
      startDate: '2025-09-01',
      endDate: '2025-12-20',
    },
  },
  {
    docId: 'wo-12',
    docType: 'workOrder',
    data: {
      name: 'QC Calibration 2026',
      workCenterId: 'wc-4',
      status: 'open',
      startDate: '2026-02-01',
      endDate: '2026-06-30',
    },
  },
  // ── Packaging Line ───────────────────────────────────────────────
  {
    docId: 'wo-13',
    docType: 'workOrder',
    data: {
      name: 'Packaging Batch 1',
      workCenterId: 'wc-5',
      status: 'complete',
      startDate: '2025-03-15',
      endDate: '2025-05-10',
    },
  },
  {
    docId: 'wo-14',
    docType: 'workOrder',
    data: {
      name: 'Packaging Batch 2',
      workCenterId: 'wc-5',
      status: 'blocked',
      startDate: '2025-08-20',
      endDate: '2025-10-05',
    },
  },
  {
    docId: 'wo-15',
    docType: 'workOrder',
    data: {
      name: 'Packaging Batch 3',
      workCenterId: 'wc-5',
      status: 'open',
      startDate: '2026-01-01',
      endDate: '2026-04-15',
    },
  },
];
