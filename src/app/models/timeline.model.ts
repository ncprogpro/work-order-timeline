export type Timescale = 'day' | 'week' | 'month';

export interface TimelineRange {
  start: Date;
  end: Date;
}

/** One column in the header (label + date range it represents). */
export interface TimelineColumn {
  label: string;
  start: Date;
  end: Date;
}
