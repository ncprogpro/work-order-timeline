import { Component, input, output, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkCenterDocument } from '../../models/work-center.model';
import { WorkOrderDocument } from '../../models/work-order.model';
import { TimelineRange } from '../../models/timeline.model';
import { TimelineCalcService } from '../../services/timeline-calc.service';
import { WorkOrderBarComponent } from '../work-order-bar/work-order-bar.component';

@Component({
  selector: 'app-timeline-row',
  standalone: true,
  imports: [CommonModule, WorkOrderBarComponent],
  templateUrl: './timeline-row.component.html',
  styleUrl: './timeline-row.component.scss',
})
export class TimelineRowComponent {
  private timelineCalc = inject(TimelineCalcService);

  workCenter = input.required<WorkCenterDocument>();
  workOrders = input.required<WorkOrderDocument[]>();
  range = input.required<TimelineRange>();
  totalWidth = input.required<number>();
  columnWidth = input.required<number>();

  emptyAreaClick = output<number>();
  editOrder = output<string>();
  deleteOrder = output<string>();

  /** Work orders for this row only. */
  rowOrders = computed(() => {
    const wc = this.workCenter();
    const all = this.workOrders();
    return all.filter((o) => o.data.workCenterId === wc.docId);
  });

  onRowClick(event: MouseEvent): void {
    // Work order bars already call stopPropagation, so if we get here
    // the click was on empty space. Calculate percent from the row-content width.
    const row = event.currentTarget as HTMLElement;
    const rowContent = row.querySelector('.row-content') as HTMLElement;
    if (!rowContent) return;
    // Get click X relative to row-content
    const rect = rowContent.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percent = (clickX / rowContent.offsetWidth) * 100;
    this.emptyAreaClick.emit(percent);
  }
}
