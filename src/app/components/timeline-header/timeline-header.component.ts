import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineRange } from '../../models/timeline.model';
import { Timescale } from '../../models/timeline.model';
import { TimelineCalcService } from '../../services/timeline-calc.service';

@Component({
  selector: 'app-timeline-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './timeline-header.component.html',
  styleUrl: './timeline-header.component.scss',
})
export class TimelineHeaderComponent {
  range = input.required<TimelineRange | null>();
  timescale = input.required<Timescale>();
  totalWidth = input.required<number>();
  columnWidth = input.required<number>();

  constructor(private timelineCalc: TimelineCalcService) {}

  columns = computed(() => {
    const r = this.range();
    const ts = this.timescale();
    if (!r) return [];
    return this.timelineCalc.getColumns(r, ts);
  });
}
