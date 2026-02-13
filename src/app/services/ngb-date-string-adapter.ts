import { Injectable } from '@angular/core';
import { NgbDateAdapter, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

/**
 * Adapter that converts between NgbDateStruct and ISO date strings (YYYY-MM-DD).
 * This allows reactive form controls to store plain strings while ngb-datepicker
 * works with its native NgbDateStruct format internally.
 */
@Injectable()
export class NgbDateStringAdapter extends NgbDateAdapter<string> {
  fromModel(value: string | null): NgbDateStruct | null {
    if (!value) return null;
    const parts = value.split('-');
    if (parts.length !== 3) return null;
    return {
      year: +parts[0],
      month: +parts[1],
      day: +parts[2],
    };
  }

  toModel(date: NgbDateStruct | null): string | null {
    if (!date) return null;
    const y = date.year;
    const m = String(date.month).padStart(2, '0');
    const d = String(date.day).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
