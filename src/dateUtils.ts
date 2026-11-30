export function getEffectiveTimezone(householdTimezone?: string): string | undefined {
  if (householdTimezone && householdTimezone.trim()) {
    const trimmed = householdTimezone.trim();
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: trimmed });
      return trimmed;
    } catch {
      // Fall back to browser local timezone if an invalid timezone was saved
    }
  }
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}

export function getDateStrInTimezone(
  isoOrDate: string | Date | null | undefined,
  timezone?: string,
): string {
  if (!isoOrDate) return '';
  if (typeof isoOrDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)) {
    return isoOrDate;
  }
  const dt = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  if (Number.isNaN(dt.getTime())) {
    return String(isoOrDate).slice(0, 10);
  }
  const tz = getEffectiveTimezone(timezone);
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(dt);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback to browser local date below
  }
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCompletedDateStr(
  inst: { completedAt?: string; dueDate?: string; triggerSource?: string },
  timezone?: string,
  fallback = '',
): string {
  if (inst.triggerSource === 'ad_hoc' && inst.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(inst.dueDate)) {
    return inst.dueDate;
  }
  if (inst.completedAt) {
    return getDateStrInTimezone(inst.completedAt, timezone);
  }
  if (inst.dueDate) {
    return getDateStrInTimezone(inst.dueDate, timezone);
  }
  return fallback;
}
