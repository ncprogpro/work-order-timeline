import { Injectable } from '@angular/core';
import { Timescale, TimelineRange, TimelineColumn } from '../models/timeline.model';

/**
 * Computes visible date range and header columns for the timeline.
 * Range is centered on today with buffer based on zoom.
 * Week/Month ranges are aligned to period boundaries so we get full weeks/months.
 */
@Injectable({ providedIn: 'root' })
export class TimelineCalcService {
  /** Get visible range centered on today. Aligns to week/month boundaries for those views. */
  getVisibleRange(timescale: Timescale): TimelineRange {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (timescale) {
      case 'day': {
        const start = new Date(today);
        start.setDate(start.getDate() - 14);
        const end = new Date(today);
        end.setDate(end.getDate() + 14);
        return { start, end };
      }
      case 'week': {
        // 26 weeks before and 26 after = 52 weeks total visible
        const weeksBefore = 26;
        const weeksAfter = 26;
        const start = this.getWeekStart(new Date(today.getTime() - weeksBefore * 7 * 24 * 60 * 60 * 1000));
        const end = new Date(start.getTime() + (weeksBefore + weeksAfter) * 7 * 24 * 60 * 60 * 1000);
        return { start, end };
      }
      case 'month': {
        // 6 months before and 6 months after = 12 months total (expand further: 12 each side = 24 months)
        const monthsBefore = 12;
        const monthsAfter = 12;
        const start = new Date(today.getFullYear(), today.getMonth() - monthsBefore, 1);
        const end = new Date(today.getFullYear(), today.getMonth() + monthsAfter + 1, 0); // last day of month
        return { start, end };
      }
      default: {
        const start = new Date(today);
        start.setDate(start.getDate() - 14);
        const end = new Date(today);
        end.setDate(end.getDate() + 14);
        return { start, end };
      }
    }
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
        columns.push({
          label: cur.getDate().toString(),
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
        columns.push({
          label: `W${this.getWeekNumber(weekStart)}`,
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
