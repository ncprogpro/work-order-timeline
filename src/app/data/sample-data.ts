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
 * Sample work orders (8+) across centers, all 4 statuses,
 * multiple non-overlapping orders on same center (Assembly Station).
 * Date ranges relative to "today" so timeline centers sensibly.
 */
function sampleWorkOrders(): WorkOrderDocument[] {
    const today = new Date();
    const fmt = (d: Date) => d.toISOString().slice(0, 10);

    const day = (n: number) => {
        const d = new Date(today);
        d.setDate(d.getDate() + n);
        return d;
    };

    return [
        {
            docId: 'wo-1',
            docType: 'workOrder',
            data: {
                name: 'Batch EX-2025-001',
                workCenterId: 'wc-1',
                status: 'complete',
                startDate: fmt(day(-14)),
                endDate: fmt(day(-8)),
            },
        },
        {
            docId: 'wo-2',
            docType: 'workOrder',
            data: {
                name: 'Batch EX-2025-002',
                workCenterId: 'wc-1',
                status: 'in-progress',
                startDate: fmt(day(-2)),
                endDate: fmt(day(5)),
            },
        },
        {
            docId: 'wo-3',
            docType: 'workOrder',
            data: {
                name: 'CNC Job Alpha',
                workCenterId: 'wc-2',
                status: 'open',
                startDate: fmt(day(3)),
                endDate: fmt(day(10)),
            },
        },
        {
            docId: 'wo-4',
            docType: 'workOrder',
            data: {
                name: 'Assembly Order A',
                workCenterId: 'wc-3',
                status: 'in-progress',
                startDate: fmt(day(-5)),
                endDate: fmt(day(2)),
            },
        },
        {
            docId: 'wo-5',
            docType: 'workOrder',
            data: {
                name: 'Assembly Order B',
                workCenterId: 'wc-3',
                status: 'open',
                startDate: fmt(day(4)),
                endDate: fmt(day(11)),
            },
        },
        {
            docId: 'wo-6',
            docType: 'workOrder',
            data: {
                name: 'QC Inspection Run',
                workCenterId: 'wc-4',
                status: 'blocked',
                startDate: fmt(day(0)),
                endDate: fmt(day(7)),
            },
        },
        {
            docId: 'wo-7',
            docType: 'workOrder',
            data: {
                name: 'Packaging Batch 1',
                workCenterId: 'wc-5',
                status: 'complete',
                startDate: fmt(day(-10)),
                endDate: fmt(day(-3)),
            },
        },
        {
            docId: 'wo-8',
            docType: 'workOrder',
            data: {
                name: 'Packaging Batch 2',
                workCenterId: 'wc-5',
                status: 'open',
                startDate: fmt(day(8)),
                endDate: fmt(day(15)),
            },
        },
    ];
}

export const SAMPLE_WORK_ORDERS: WorkOrderDocument[] = sampleWorkOrders();
