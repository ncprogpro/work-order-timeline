import { Injectable } from '@angular/core';
import { WorkCenterDocument } from '../models/work-center.model';
import { WorkOrderDocument } from '../models/work-order.model';
import { SAMPLE_WORK_CENTERS } from '../data/sample-data';
import { SAMPLE_WORK_ORDERS } from '../data/sample-data';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WorkOrderService {
  private workCentersSubject = new BehaviorSubject<WorkCenterDocument[]>(SAMPLE_WORK_CENTERS);
  private workOrdersSubject = new BehaviorSubject<WorkOrderDocument[]>(SAMPLE_WORK_ORDERS);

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
    this.workOrdersSubject.next([...this.workOrders, order]);
  }

  updateWorkOrder(docId: string, data: Partial<WorkOrderDocument['data']>): void {
    const list = this.workOrders.map((wo) =>
      wo.docId === docId ? { ...wo, data: { ...wo.data, ...data } } : wo
    );
    this.workOrdersSubject.next(list);
  }

  deleteWorkOrder(docId: string): void {
    this.workOrdersSubject.next(this.workOrders.filter((wo) => wo.docId !== docId));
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
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    for (const wo of this.workOrders) {
      if (wo.data.workCenterId !== workCenterId) continue;
      if (excludeDocId && wo.docId === excludeDocId) continue;
      const oStart = new Date(wo.data.startDate).getTime();
      const oEnd = new Date(wo.data.endDate).getTime();
      if (start < oEnd && end > oStart) return true;
    }
    return false;
  }

  generateDocId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }
}
