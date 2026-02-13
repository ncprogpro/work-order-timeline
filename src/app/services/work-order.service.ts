import { Injectable } from '@angular/core';
import { WorkCenterDocument } from '../models/work-center.model';
import { WorkOrderDocument } from '../models/work-order.model';
import { SAMPLE_WORK_CENTERS, SAMPLE_WORK_ORDERS } from '../data/sample-data';
import { BehaviorSubject } from 'rxjs';

const LS_WORK_ORDERS_KEY = 'wo_timeline_workOrders';
const LS_WORK_CENTERS_KEY = 'wo_timeline_workCenters';

@Injectable({ providedIn: 'root' })
export class WorkOrderService {
  private workCentersSubject = new BehaviorSubject<WorkCenterDocument[]>(
    this.loadWorkCenters()
  );
  private workOrdersSubject = new BehaviorSubject<WorkOrderDocument[]>(
    this.loadWorkOrders()
  );

  workCenters$ = this.workCentersSubject.asObservable();
  workOrders$ = this.workOrdersSubject.asObservable();

  get workCenters(): WorkCenterDocument[] {
    return this.workCentersSubject.value;
  }

  get workOrders(): WorkOrderDocument[] {
    return this.workOrdersSubject.value;
  }

  getWorkOrdersByCenter(workCenterId: string): WorkOrderDocument[] {
    return this.workOrders.filter((wo) => wo.data.workCenterId === workCenterId);
  }

  addWorkOrder(order: WorkOrderDocument): void {
    const updated = [...this.workOrders, order];
    this.workOrdersSubject.next(updated);
    this.persistWorkOrders(updated);
  }

  updateWorkOrder(docId: string, data: Partial<WorkOrderDocument['data']>): void {
    const updated = this.workOrders.map((wo) =>
      wo.docId === docId ? { ...wo, data: { ...wo.data, ...data } } : wo
    );
    this.workOrdersSubject.next(updated);
    this.persistWorkOrders(updated);
  }

  deleteWorkOrder(docId: string): void {
    const updated = this.workOrders.filter((wo) => wo.docId !== docId);
    this.workOrdersSubject.next(updated);
    this.persistWorkOrders(updated);
  }

  getWorkOrder(docId: string): WorkOrderDocument | undefined {
    return this.workOrders.find((wo) => wo.docId === docId);
  }

  /**
   * Check if a date range overlaps with any existing order on the same work center.
   * Exclude the order with excludeDocId when editing.
   */
  hasOverlap(
    workCenterId: string,
    startDate: string,
    endDate: string,
    excludeDocId?: string
  ): boolean {
    return !!this.findOverlap(workCenterId, startDate, endDate, excludeDocId);
  }

  /**
   * Find the first overlapping work order on the same work center.
   * Returns the conflicting order, or null if none.
   */
  findOverlap(
    workCenterId: string,
    startDate: string,
    endDate: string,
    excludeDocId?: string
  ): WorkOrderDocument | null {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    for (const wo of this.workOrders) {
      if (wo.data.workCenterId !== workCenterId) continue;
      if (excludeDocId && wo.docId === excludeDocId) continue;
      const oStart = new Date(wo.data.startDate).getTime();
      const oEnd = new Date(wo.data.endDate).getTime();
      if (start < oEnd && end > oStart) return wo;
    }
    return null;
  }

  generateDocId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  /** Reset to sample data and clear localStorage. */
  resetToDefaults(): void {
    this.workCentersSubject.next(SAMPLE_WORK_CENTERS);
    this.workOrdersSubject.next(SAMPLE_WORK_ORDERS);
    this.persistWorkCenters(SAMPLE_WORK_CENTERS);
    this.persistWorkOrders(SAMPLE_WORK_ORDERS);
  }

  // ─── localStorage helpers ───

  private loadWorkCenters(): WorkCenterDocument[] {
    try {
      const raw = localStorage.getItem(LS_WORK_CENTERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WorkCenterDocument[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { /* fall through */ }
    // First run — seed from sample data and persist
    this.persistWorkCenters(SAMPLE_WORK_CENTERS);
    return SAMPLE_WORK_CENTERS;
  }

  private loadWorkOrders(): WorkOrderDocument[] {
    try {
      const raw = localStorage.getItem(LS_WORK_ORDERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WorkOrderDocument[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch { /* fall through */ }
    // First run — seed from sample data and persist
    this.persistWorkOrders(SAMPLE_WORK_ORDERS);
    return SAMPLE_WORK_ORDERS;
  }

  private persistWorkOrders(orders: WorkOrderDocument[]): void {
    try {
      localStorage.setItem(LS_WORK_ORDERS_KEY, JSON.stringify(orders));
    } catch { /* storage full or unavailable — silently ignore */ }
  }

  private persistWorkCenters(centers: WorkCenterDocument[]): void {
    try {
      localStorage.setItem(LS_WORK_CENTERS_KEY, JSON.stringify(centers));
    } catch { /* storage full or unavailable — silently ignore */ }
  }
}
