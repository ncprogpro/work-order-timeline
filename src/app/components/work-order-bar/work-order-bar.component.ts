import { Component, input, output, inject, HostListener, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { WorkOrderDocument } from '../../models/work-order.model';
import { TimelineRange } from '../../models/timeline.model';
import { TimelineCalcService } from '../../services/timeline-calc.service';

@Component({
  selector: 'app-work-order-bar',
  standalone: true,
  imports: [CommonModule, NgbTooltipModule],
  templateUrl: './work-order-bar.component.html',
  styleUrl: './work-order-bar.component.scss',
})
export class WorkOrderBarComponent {
  private timelineCalc = inject(TimelineCalcService);
  private elRef = inject(ElementRef);

  @ViewChild('menuBtn', { static: false }) menuBtnRef!: ElementRef<HTMLButtonElement>;

  order = input.required<WorkOrderDocument>();
  range = input.required<TimelineRange>();

  edit = output<string>();
  delete = output<string>();

  menuOpen = false;
  dropdownStyle: { [key: string]: string } = {};

  @HostListener('document:click', ['$event'])
  closeMenuOnClickOutside(event: MouseEvent): void {
    if (!this.menuOpen) return;
    const host = this.elRef.nativeElement as HTMLElement;
    if (host.contains(event.target as Node)) return;
    this.menuOpen = false;
  }

  get leftPercent(): number {
    const r = this.range();
    const start = new Date(this.order().data.startDate);
    return this.timelineCalc.dateToPercent(start, r);
  }

  get widthPercent(): number {
    const r = this.range();
    const start = new Date(this.order().data.startDate).getTime();
    const end = new Date(this.order().data.endDate).getTime();
    const rangeStart = r.start.getTime();
    const rangeEnd = r.end.getTime();
    const left = ((start - rangeStart) / (rangeEnd - rangeStart)) * 100;
    const right = ((end - rangeStart) / (rangeEnd - rangeStart)) * 100;
    return Math.max(2, Math.min(100 - left, right - left));
  }

  get statusLabel(): string {
    const s = this.order().data.status;
    return s === 'in-progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1);
  }

  get statusClass(): string {
    return 'status-' + this.order().data.status;
  }

  get tooltipText(): string {
    const o = this.order().data;
    const start = this.formatDate(o.startDate);
    const end = this.formatDate(o.endDate);
    return `${o.name}\nStatus: ${this.statusLabel}\n${start} – ${end}`;
  }

  private formatDate(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  toggleMenu(event: Event): void {
    event.stopPropagation();
    this.menuOpen = !this.menuOpen;

    if (this.menuOpen && this.menuBtnRef) {
      const rect = this.menuBtnRef.nativeElement.getBoundingClientRect();
      this.dropdownStyle = {
        position: 'fixed',
        top: `${rect.bottom + 2}px`,
        left: `${rect.right}px`,
        transform: 'translateX(-100%)',
      };
    }
  }

  onEdit(event: Event): void {
    event.stopPropagation();
    this.menuOpen = false;
    this.edit.emit(this.order().docId);
  }

  onDelete(event: Event): void {
    event.stopPropagation();
    this.menuOpen = false;
    this.delete.emit(this.order().docId);
  }
}
