import { Component, signal, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';
import { TimelineComponent } from './components/timeline/timeline.component';
import { WorkOrderPanelComponent } from './components/work-order-panel/work-order-panel.component';
import { WorkOrderService } from './services/work-order.service';
import { Timescale } from './models/timeline.model';

const VALID_TIMESCALES: Timescale[] = ['day', 'week', 'month'];

function readTimescaleFromUrl(): Timescale {
  const params = new URLSearchParams(window.location.search);
  const val = params.get('timescale');
  if (val && VALID_TIMESCALES.includes(val as Timescale)) {
    return val as Timescale;
  }
  return 'day';
}

type PanelMode = 'create' | 'edit' | null;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, TimelineComponent, WorkOrderPanelComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private workOrderService = inject(WorkOrderService);

  @ViewChild(TimelineComponent) timelineRef!: TimelineComponent;

  timescale = signal<Timescale>(readTimescaleFromUrl());

  setTimescale(ts: Timescale): void {
    this.timescale.set(ts);
    const url = new URL(window.location.href);
    url.searchParams.set('timescale', ts);
    window.history.replaceState({}, '', url.toString());
  }

  panelOpen = signal<PanelMode>(null);
  createContext = signal<{ workCenterId: string; startDate: Date } | null>(null);
  editDocId = signal<string | null>(null);

  openCreate(ctx: { workCenterId: string; startDate: Date }): void {
    this.createContext.set(ctx);
    this.editDocId.set(null);
    this.panelOpen.set('create');
  }

  openEdit(docId: string): void {
    this.editDocId.set(docId);
    this.createContext.set(null);
    this.panelOpen.set('edit');
  }

  closePanel(): void {
    this.panelOpen.set(null);
    this.createContext.set(null);
    this.editDocId.set(null);
  }

  onDelete(docId: string): void {
    this.workOrderService.deleteWorkOrder(docId);
    if (this.editDocId() === docId) this.closePanel();
  }

  goToToday(): void {
    this.timelineRef?.scrollToToday();
  }
}
