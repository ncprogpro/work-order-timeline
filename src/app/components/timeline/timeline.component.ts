import { Component, OnInit, OnDestroy, signal, computed, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrderService } from '../../services/work-order.service';
import { TimelineCalcService } from '../../services/timeline-calc.service';
import { WorkCenterDocument } from '../../models/work-center.model';
import { WorkOrderDocument } from '../../models/work-order.model';
import { Timescale, TimelineRange } from '../../models/timeline.model';
import { TimelineHeaderComponent } from '../timeline-header/timeline-header.component';
import { TimelineRowComponent } from '../timeline-row/timeline-row.component';

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [CommonModule, TimelineHeaderComponent, TimelineRowComponent],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss',
})
export class TimelineComponent implements OnInit, OnDestroy {
  private workOrderService = inject(WorkOrderService);
  private timelineCalc = inject(TimelineCalcService);

  timescale = signal<Timescale>('day');
  range = signal<TimelineRange | null>(null);
  workCenters = signal<WorkCenterDocument[]>([]);
  workOrders = signal<WorkOrderDocument[]>([]);

  todayPercent = computed(() => {
    const r = this.range();
    if (!r) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.timelineCalc.dateToPercent(today, r);
  });

  columns = computed(() => {
    const r = this.range();
    if (!r) return [];
    return this.timelineCalc.getColumns(r, this.timescale());
  });

  columnWidth = computed(() => this.timelineCalc.getColumnWidth(this.timescale()));
  totalTimelineWidth = computed(() => this.columns().length * this.columnWidth());

  private sub = this.workOrderService.workCenters$.subscribe((wc) =>
    this.workCenters.set(wc)
  );
  private sub2 = this.workOrderService.workOrders$.subscribe((wo) =>
    this.workOrders.set(wo)
  );

  ngOnInit(): void {
    this.updateRange();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    this.sub2.unsubscribe();
  }

  setTimescale(ts: Timescale): void {
    this.timescale.set(ts);
    this.updateRange();
  }

  private updateRange(): void {
    this.range.set(this.timelineCalc.getVisibleRange(this.timescale()));
  }

  /** Emitted when user clicks empty area on a row: workCenterId and suggested start date. */
  createRequest = output<{ workCenterId: string; startDate: Date }>();
  editRequest = output<string>();
  deleteRequest = output<string>();

  onRowClick(workCenterId: string, percent: number): void {
    const r = this.range();
    if (!r) return;
    const startDate = this.timelineCalc.percentToDate(percent, r);
    this.createRequest.emit({ workCenterId, startDate });
  }
}
