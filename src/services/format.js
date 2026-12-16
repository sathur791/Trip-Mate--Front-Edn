export const money = (n) => Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

export const day = (d) => (d ? String(d).slice(0, 10) : '');

export const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

export const total = (list = []) => list.reduce((s, e) => s + Number(e.amount || 0), 0);

export const status = (t) =>
  day(t.startDate) > today() ? 'Upcoming' : day(t.endDate) < today() ? 'Completed' : 'Ongoing';

export function prettyDay(d) {
  const iso = day(d);
  if (!iso) return '';
  const [y, m, dt] = iso.split('-').map(Number);
  return new Date(y, m - 1, dt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function diffDays(fromIso, toIso) {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5);
}

export function daysLabel(trip) {
  const now = today();
  const start = day(trip.startDate);
  const end = day(trip.endDate);
  if (start > now) {
    const n = diffDays(now, start);
    return n === 1 ? 'Starts tomorrow' : `${n} days left`;
  }
  if (end < now) {
    return 'Trip ended';
  }
  const left = diffDays(now, end);
  if (left === 0) return 'Ends today';
  return left === 1 ? '1 day remaining' : `${left} days remaining`;
}

export function budgetStats(trip) {
  const budget = Number(trip.budget || 0);
  const spent = total(trip.expenses || []);
  const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  return {
    budget,
    spent,
    remaining: budget - spent,
    pct,
    barPct: Math.min(100, Math.max(0, pct)),
    over: spent > budget,
    near: budget > 0 && spent >= budget * 0.85 && spent <= budget,
  };
}
