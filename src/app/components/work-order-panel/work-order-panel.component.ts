import {
  Component,
  input,
  output,
  effect,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbDatepickerModule, NgbDateAdapter } from '@ng-bootstrap/ng-bootstrap';
import { NgbDateStringAdapter } from '../../services/ngb-date-string-adapter';
import { WorkOrderService } from '../../services/work-order.service';
import { WorkOrderDocument } from '../../models/work-order.model';
import { WorkOrderStatus } from '../../models/work-order.model';

const STATUS_OPTIONS: { value: WorkOrderStatus; label: string; bg: string; color: string }[] = [
  { value: 'open', label: 'Open', bg: 'rgba(214, 216, 255, 1)', color: '#0d47a1' },
  { value: 'in-progress', label: 'In Progress', bg: 'rgba(214, 216, 255, 1)', color: 'rgba(62, 64, 219, 1)' },
  { value: 'complete', label: 'Complete', bg: 'rgba(225, 255, 204, 1)', color: 'rgba(8, 162, 104, 1)' },
  { value: 'blocked', label: 'Blocked', bg: 'rgba(252, 238, 181, 1)', color: 'rgba(177, 54, 0, 1)' },
];

@Component({
  selector: 'app-work-order-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule, NgbDatepickerModule],
  providers: [{ provide: NgbDateAdapter, useClass: NgbDateStringAdapter }],
  templateUrl: './work-order-panel.component.html',
  styleUrl: './work-order-panel.component.scss',
})
export class WorkOrderPanelComponent {
  private fb = inject(FormBuilder);
  private workOrderService = inject(WorkOrderService);

  /** 'create' | 'edit' */
  mode = input<'create' | 'edit'>('create');
  /** For create: which work center and initial start date. */
  createContext = input<{ workCenterId: string; startDate: Date } | null>(null);
  /** For edit: work order docId to load. */
  editDocId = input<string | null>(null);

  closed = output<void>();
  saved = output<void>();

  overlapError = signal<string | null>(null);

  form = this.fb.group({
    name: ['', Validators.required],
    status: this.fb.nonNullable.control<WorkOrderStatus>('open', Validators.required),
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
  }, { validators: this.endAfterStartValidator });

  statusOptions = STATUS_OPTIONS;

  isEdit = computed(() => this.mode() === 'edit');
  title = computed(() => (this.isEdit() ? 'Work Order Details' : 'Work Order Details'));
  submitLabel = computed(() => (this.isEdit() ? 'Save' : 'Create'));

  constructor() {
    effect(() => {
      const ctx = this.createContext();
      const docId = this.editDocId();
      if (this.mode() === 'create' && ctx) {
        this.overlapError.set(null);
        const end = new Date(ctx.startDate);
        end.setDate(end.getDate() + 7);
        this.form.patchValue({
          name: '',
          status: 'open',
          startDate: ctx.startDate.toISOString().slice(0, 10),
          endDate: end.toISOString().slice(0, 10),
        });
      } else if (this.mode() === 'edit' && docId) {
        this.overlapError.set(null);
        const order = this.workOrderService.getWorkOrder(docId);
        if (order) {
          this.form.patchValue({
            name: order.data.name,
            status: order.data.status,
            startDate: order.data.startDate,
            endDate: order.data.endDate,
          });
        }
      }
    }, { allowSignalWrites: true });
  }

  private endAfterStartValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const start = control.get('startDate')?.value as string;
    const end = control.get('endDate')?.value as string;
    if (!start || !end) return null;
    if (end <= start) return { endBeforeStart: true };
    return null;
  }

  get workCenterIdForValidation(): string | null {
    if (this.mode() === 'create') return this.createContext()?.workCenterId ?? null;
    const docId = this.editDocId();
    if (!docId) return null;
    return this.workOrderService.getWorkOrder(docId)?.data.workCenterId ?? null;
  }

  onBackdropClick(): void {
    this.closed.emit();
  }

  onPanelClick(event: Event): void {
    event.stopPropagation();
  }

  cancel(): void {
    this.closed.emit();
  }

  submit(): void {
    this.overlapError.set(null);
    this.form.markAllAsTouched();
    this.form.updateValueAndValidity();
    if (this.form.invalid) return;

    const v = this.form.getRawValue();
    const startStr = v.startDate!;
    const endStr = v.endDate!;
    const workCenterId = this.workCenterIdForValidation;
    if (!workCenterId) return;

    const excludeDocId = this.mode() === 'edit' ? this.editDocId() ?? undefined : undefined;
    const conflicting = this.workOrderService.findOverlap(workCenterId, startStr, endStr, excludeDocId);
    if (conflicting) {
      const name = conflicting.data.name;
      const from = this.formatDate(conflicting.data.startDate);
      const to = this.formatDate(conflicting.data.endDate);
      this.overlapError.set(
        `This date range overlaps with "${name}" (${from} – ${to}). Please adjust your dates.`
      );
      return;
    }

    if (this.mode() === 'edit') {
      const docId = this.editDocId()!;
      this.workOrderService.updateWorkOrder(docId, {
        name: v.name!,
        status: v.status,
        startDate: startStr,
        endDate: endStr,
      });
    } else {
      this.workOrderService.addWorkOrder({
        docId: this.workOrderService.generateDocId('wo'),
        docType: 'workOrder',
        data: {
          name: v.name!,
          workCenterId,
          status: v.status,
          startDate: startStr,
          endDate: endStr,
        },
      });
    }
    this.saved.emit();
    this.closed.emit();
  }

  private formatDate(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
