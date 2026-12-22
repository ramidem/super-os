import type { MetricsResponse } from '@super-os/contracts';

const METRICS = [
  { label: 'Applications', key: 'applications' },
  { label: 'Outreach', key: 'outreach' },
  { label: 'Follow-ups', key: 'followups' },
  { label: 'Freelance', key: 'freelance_outreach' },
  { label: 'DSA min', key: 'dsa_min' },
  { label: 'Money moves', key: 'money_actions' },
] as const;

export interface MetricRow {
  key: string;
  label: string;
  today: number;
  daily: number | null;
  week: number;
  weekly: number | null;
}

export interface MetricsSummary {
  hasData: boolean;
  day: number | null;
  pace: number | null;
  income: number;
  funnel: {
    applications: number;
    responses: number;
    interviews: number;
    offers: number;
  };
  table: MetricRow[];
  alarms: string[];
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function asNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function getWeekDates(today: Date): string[] {
  const dayOfWeek = today.getDay() || 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek - 1));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return toIsoDate(d);
  });
}

export function computeMetricsSummary(
  data: MetricsResponse | null,
  now: Date = new Date(),
): MetricsSummary {
  const days = data?.days ?? {};
  const targets = asRecord(data?.targets);
  const dailyTargets = asRecord(targets.daily);
  const weeklyTargets = asRecord(targets.weekly);
  const plan = asRecord(data?.plan);

  const todayIso = toIsoDate(now);
  const weekKeys = getWeekDates(now);
  const allDayKeys = Object.keys(days);

  const total = (key: string, keys: string[]): number =>
    keys.reduce((sum, d) => sum + asNumber(days[d]?.[key]), 0);

  const table: MetricRow[] = METRICS.map(({ label, key }) => {
    const dailyRaw = dailyTargets[key];
    const daily =
      typeof dailyRaw === 'number' && Number.isFinite(dailyRaw)
        ? dailyRaw
        : null;
    const weeklyRaw = weeklyTargets[key];
    const weekly =
      typeof weeklyRaw === 'number' && Number.isFinite(weeklyRaw)
        ? weeklyRaw
        : daily !== null
          ? daily * 7
          : null;

    return {
      key,
      label,
      today: total(key, [todayIso]),
      daily,
      week: total(key, weekKeys),
      weekly,
    };
  });

  const funnel = {
    applications: total('applications', allDayKeys),
    responses: total('responses', allDayKeys),
    interviews: total('interviews', allDayKeys),
    offers: total('offers', allDayKeys),
  };

  let day: number | null = null;
  if (typeof plan.start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(plan.start)) {
    const startMs = new Date(`${plan.start}T00:00:00`).getTime();
    const todayMs = new Date(`${todayIso}T00:00:00`).getTime();
    if (Number.isFinite(startMs) && Number.isFinite(todayMs)) {
      day = Math.floor((todayMs - startMs) / 86_400_000) + 1;
    }
  }

  const alarms: string[] = [];
  if (funnel.applications >= 30 && funnel.interviews === 0) {
    alarms.push('30+ applications, 0 interviews: fix positioning');
  }
  if (funnel.interviews >= 3 && funnel.offers === 0) {
    alarms.push('3+ interviews, 0 offers: fix preparation');
  }

  const hasData = allDayKeys.length > 0 || Object.keys(targets).length > 0;

  return {
    hasData,
    day,
    pace:
      day && day > 0 ? Math.round((funnel.applications / day) * 10) / 10 : null,
    income: total('income_php', allDayKeys),
    funnel,
    table,
    alarms,
  };
}
