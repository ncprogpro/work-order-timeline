import {
  Component, OnDestroy, AfterViewInit,
  computed, inject, input, output, effect,
  ViewChild, ElementRef, signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrderService } from '../../services/work-order.service';
import { TimelineCalcService } from '../../services/timeline-calc.service';
import { WorkCenterDocument } from '../../models/work-center.model';
import { WorkOrderDocument } from '../../models/work-order.model';
import { Timescale } from '../../models/timeline.model';
import { TimelineHeaderComponent } from '../timeline-header/timeline-header.component';
import { TimelineRowComponent } from '../timeline-row/timeline-row.component';

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [CommonModule, TimelineHeaderComponent, TimelineRowComponent],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss',
})
export class TimelineComponent implements OnDestroy, AfterViewInit {
  private workOrderService = inject(WorkOrderService);
  private timelineCalc = inject(TimelineCalcService);

  @ViewChild('scrollEl') scrollEl!: ElementRef<HTMLElement>;

  timescale = input.required<Timescale>();

  /**
   * Range is a computed signal derived from the timescale AND the current
   * work orders, so it spans from the earliest to the latest order date.
   */
  range = computed(() => this.timelineCalc.getVisibleRange(this.timescale(), this.workOrders()));

  workCenters = signal<WorkCenterDocument[]>([]);
  workOrders = signal<WorkOrderDocument[]>([]);

  todayPercent = computed(() => {
    const r = this.range();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.timelineCalc.dateToPercent(today, r);
  });

  columns = computed(() => {
    const r = this.range();
    return this.timelineCalc.getColumns(r, this.timescale());
  });

  columnWidth = computed(() => this.timelineCalc.getColumnWidth(this.timescale()));
  totalTimelineWidth = computed(() => this.columns().length * this.columnWidth());

  currentPeriodLabel = computed(() => {
    switch (this.timescale()) {
      case 'day':   return 'Current day';
      case 'week':  return 'Current week';
      case 'month': return 'Current month';
      default:      return 'Current day';
    }
  });

  private sub = this.workOrderService.workCenters$.subscribe((wc) =>
    this.workCenters.set(wc)
  );
  private sub2 = this.workOrderService.workOrders$.subscribe((wo) =>
    this.workOrders.set(wo)
  );

  private viewReady = false;

  constructor() {
    // Scroll to today whenever timescale changes (after the DOM updates)
    effect(() => {
      // Track timescale and all derived values so the effect fires after they update
      this.timescale();
      this.totalTimelineWidth();
      this.todayPercent();
      if (this.viewReady) {
        requestAnimationFrame(() => this.scrollToToday());
      }
    });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    requestAnimationFrame(() => this.scrollToToday());
  }

  /**
   * Scroll the timeline so that today's date is roughly centered
   * in the visible viewport.
   */
  private scrollToToday(): void {
    const el = this.scrollEl?.nativeElement;
    const totalW = this.totalTimelineWidth();
    if (!el || !totalW) return;

    const todayPct = this.todayPercent();
    if (todayPct === null) return;

    const todayPx = (todayPct / 100) * totalW;
    const viewportW = el.clientWidth;
    el.scrollLeft = todayPx - viewportW / 2;
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    this.sub2.unsubscribe();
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
