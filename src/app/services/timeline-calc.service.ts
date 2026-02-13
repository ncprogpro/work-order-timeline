import { Injectable } from '@angular/core';
import { Timescale, TimelineRange, TimelineColumn } from '../models/timeline.model';
import { WorkOrderDocument } from '../models/work-order.model';

/**
 * Computes visible date range and header columns for the timeline.
 * Range spans from the earliest to the latest work-order date, with padding,
 * and always includes today. Boundaries are aligned to the timescale.
 */
@Injectable({ providedIn: 'root' })
export class TimelineCalcService {
  /**
   * Build a visible range that covers every order's date span.
   * Adds padding so there is room to scroll before/after the data,
   * and always includes today.
   */
  getVisibleRange(timescale: Timescale, workOrders: WorkOrderDocument[]): TimelineRange {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // ── 1. Find the min start and max end across all orders ──
    let minTime = today.getTime();
    let maxTime = today.getTime();
    for (const wo of workOrders) {
      const s = new Date(wo.data.startDate).getTime();
      const e = new Date(wo.data.endDate).getTime();
      if (s < minTime) minTime = s;
      if (e > maxTime) maxTime = e;
    }

    // ── 2. Add padding so the timeline doesn't start/end right at the data edges ──
    const MS_PER_DAY = 24 * 60 * 60 * 1000;
    const padDays = timescale === 'day' ? 30 : timescale === 'week' ? 28 : 60;
    const padMs = padDays * MS_PER_DAY;
    const rawStart = new Date(minTime - padMs);
    const rawEnd = new Date(maxTime + padMs);

    // ── 3. Align boundaries to the timescale ──
    let start: Date;
    let end: Date;

    switch (timescale) {
      case 'day': {
        start = new Date(rawStart);
        start.setHours(0, 0, 0, 0);
        end = new Date(rawEnd);
        end.setHours(0, 0, 0, 0);
        break;
      }
      case 'week': {
        start = this.getWeekStart(rawStart);
        const endWeekStart = this.getWeekStart(rawEnd);
        end = new Date(endWeekStart.getTime() + 7 * MS_PER_DAY); // end of that week
        break;
      }
      case 'month': {
        start = new Date(rawStart.getFullYear(), rawStart.getMonth(), 1);
        end = new Date(rawEnd.getFullYear(), rawEnd.getMonth() + 1, 0); // last day of month
        break;
      }
      default: {
        start = new Date(rawStart);
        start.setHours(0, 0, 0, 0);
        end = new Date(rawEnd);
        end.setHours(0, 0, 0, 0);
        break;
      }
    }

    return { start, end };
  }

  /** Build header columns for the current timescale. */
  getColumns(range: TimelineRange, timescale: Timescale): TimelineColumn[] {
    const columns: TimelineColumn[] = [];
    const endTime = range.end.getTime();

    if (timescale === 'day') {
      const cur = new Date(range.start);
      cur.setHours(0, 0, 0, 0);
      while (cur.getTime() <= endTime) {
        const next = new Date(cur);
        next.setDate(next.getDate() + 1);
        // Show month abbreviation on the 1st of each month for orientation
        const dayNum = cur.getDate();
        const label = dayNum === 1
          ? cur.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : dayNum.toString();
        columns.push({
          label,
          start: new Date(cur),
          end: new Date(next.getTime() - 1),
        });
        cur.setDate(cur.getDate() + 1);
      }
      return columns;
    }

    if (timescale === 'week') {
      let weekStart = this.getWeekStart(range.start);
      const msPerWeek = 7 * 24 * 60 * 60 * 1000;
      while (weekStart.getTime() <= endTime) {
        const weekEnd = new Date(weekStart.getTime() + msPerWeek - 1);
        const wn = this.getWeekNumber(weekStart);
        const yr = String(weekStart.getFullYear())
        columns.push({
          label: `W${wn} ${yr}`,
          start: new Date(weekStart),
          end: weekEnd,
        });
        weekStart = new Date(weekStart.getTime() + msPerWeek);
      }
      return columns;
    }

    if (timescale === 'month') {
      let y = range.start.getFullYear();
      let m = range.start.getMonth();
      // Ensure we start at the 1st of the month
      let monthStart = new Date(y, m, 1);
      while (monthStart.getTime() <= endTime) {
        const monthEnd = new Date(y, m + 1, 0);
        columns.push({
          label: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          start: new Date(monthStart),
          end: monthEnd,
        });
        m += 1;
        if (m > 11) {
          m = 0;
          y += 1;
        }
        monthStart = new Date(y, m, 1);
      }
      return columns;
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
        return 120;
      case 'month':
        return 90;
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
