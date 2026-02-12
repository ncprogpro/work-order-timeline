import { Injectable } from '@angular/core';
import { Timescale, TimelineRange, TimelineColumn } from '../models/timeline.model';

/**
 * Computes visible date range and header columns for the timeline.
 * Range is centered on today with buffer based on zoom (e.g. ±2 weeks for day).
 */
@Injectable({ providedIn: 'root' })
export class TimelineCalcService {
  /** Get visible range centered on today. */
  getVisibleRange(timescale: Timescale): TimelineRange {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let daysBefore: number;
    let daysAfter: number;
    switch (timescale) {
      case 'day':
        daysBefore = 14;
        daysAfter = 14;
        break;
      case 'week':
        daysBefore = 60;
        daysAfter = 60;
        break;
      case 'month':
        daysBefore = 180;
        daysAfter = 180;
        break;
      default:
        daysBefore = 14;
        daysAfter = 14;
    }
    const start = new Date(today);
    start.setDate(start.getDate() - daysBefore);
    const end = new Date(today);
    end.setDate(end.getDate() + daysAfter);
    return { start, end };
  }

  /** Build header columns for the current timescale. */
  getColumns(range: TimelineRange, timescale: Timescale): TimelineColumn[] {
    const columns: TimelineColumn[] = [];
    const cur = new Date(range.start);
    const endTime = range.end.getTime();

    while (cur.getTime() <= endTime) {
      const start = new Date(cur);
      let label: string;
      let stepDays: number;
      if (timescale === 'day') {
        label = start.getDate().toString();
        stepDays = 1;
      } else if (timescale === 'week') {
        const weekStart = this.getWeekStart(start);
        label = `W${this.getWeekNumber(weekStart)}`;
        columns.push({
          label,
          start: new Date(weekStart),
          end: new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000),
        });
        cur.setDate(cur.getDate() + 7);
        continue;
      } else {
        const monthStart = new Date(start.getFullYear(), start.getMonth(), 1);
        label = monthStart.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        columns.push({
          label,
          start: new Date(monthStart),
          end: new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0),
        });
        cur.setMonth(cur.getMonth() + 1);
        continue;
      }
      const next = new Date(cur);
      next.setDate(next.getDate() + stepDays);
      columns.push({ label, start: new Date(cur), end: new Date(next.getTime() - 1) });
      cur.setDate(cur.getDate() + stepDays);
    }
    return columns;
  }

  private getWeekStart(d: Date): Date {
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.getFullYear(), d.getMonth(), diff);
  }

  private getWeekNumber(d: Date): number {
    const first = new Date(d.getFullYear(), 0, 1);
    const days = Math.floor((d.getTime() - first.getTime()) / (24 * 60 * 60 * 1000));
    return Math.ceil((days + first.getDay() + 1) / 7);
  }

  /**
   * Convert a date to a percentage (0–100) within the given range.
   * Used for positioning bars and the current-day line.
   */
  dateToPercent(date: Date, range: TimelineRange): number {
    const start = range.start.getTime();
    const end = range.end.getTime();
    const t = date.getTime();
    if (t <= start) return 0;
    if (t >= end) return 100;
    return ((t - start) / (end - start)) * 100;
  }

  /**
   * Given a percentage (0–100) of the timeline width, return the date at that position.
   * Used when user clicks on empty area to pre-fill start date.
   */
  percentToDate(percent: number, range: TimelineRange): Date {
    const start = range.start.getTime();
    const end = range.end.getTime();
    const t = start + (percent / 100) * (end - start);
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /** Pixel width per column for alignment of header and rows. */
  getColumnWidth(timescale: Timescale): number {
    switch (timescale) {
      case 'day':
        return 36;
      case 'week':
        return 80;
      case 'month':
        return 100;
      default:
        return 36;
    }
  }

  /** Default end date: start + 7 days. */
  defaultEndDate(startDate: Date): Date {
    const end = new Date(startDate);
    end.setDate(end.getDate() + 7);
    return end;
  }
}
