import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, Compass, PieChart as PieIcon, Plus, Receipt, TrendingUp, Wallet } from 'lucide-react';
import useLoad from '../hooks/useLoad';
import { EmptyState, Stat, Wait } from '../components/ui';
import { getCategoryMeta } from '../services/categories';
import { money, prettyDay } from '../services/format';

const shortDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const tooltipStyle = {
  backgroundColor: '#ffffff',
  border: '1px solid #D9CBB4',
  borderRadius: '10px',
  boxShadow: '0 8px 24px rgba(38, 61, 48, 0.1)',
  fontSize: '0.875rem',
};

function ChartCard({ title, subtitle, children, wide }) {
  return (
    <section className={`card chart-card ${wide ? 'chart-card--wide' : ''}`}>
      <div className="chart-head">
        <h2>{title}</h2>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      <div className="chart-box">
        <ResponsiveContainer width="100%" height={270}>
          {children}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default function Analytics() {
  const [selectedId, setSelectedId] = useState('');
  const tripsRes = useLoad('/trips');
  const analyticsRes = useLoad(`/analytics${selectedId ? `?tripId=${selectedId}` : ''}`);

  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  const error = tripsRes.error || analyticsRes.error;
  const retry = () => {
    if (tripsRes.error) tripsRes.reload();
    if (analyticsRes.error) analyticsRes.reload();
  };

  if (!tripsRes.data || !analyticsRes.data) {
    return <Wait error={error} onRetry={retry} count={4} />;
  }

  const trips = tripsRes.data;
  const { budget, spent, remaining, utilization, avgPerDay, byCategory: cats, daily } =
    analyticsRes.data;
  const selectedTrip = selectedId ? trips.find((t) => t._id === selectedId) : null;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Analytics</h1>
          <p className="page-head-sub">Spending breakdown across categories and travel days</p>
        </div>

        {trips.length > 0 && (
          <div className="analytics-filter">
            <label htmlFor="analytics-trip-filter" className="sr-only">
              Filter analytics by trip
            </label>
            <select
              id="analytics-trip-filter"
              className="sort-select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              <option value="">All trips ({trips.length})</option>
              {trips.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {!trips.length ? (
        <EmptyState
          icon={Compass}
          title="No trips to analyze yet"
          description="Create a trip and log some expenses to unlock spending charts and category insights."
          action={
            <Link className="button btn-sunset" to="/plan">
              <Plus size={16} aria-hidden="true" />
              Plan your first trip
            </Link>
          }
        />
      ) : (
        <>
          <div className="stats-grid">
            <Stat label="Total budget" animateNumber={budget} format={(n) => `₹${money(n)}`} icon={Wallet} />
            <Stat label="Total expenses" animateNumber={spent} format={(n) => `₹${money(n)}`} icon={Receipt} />
            <Stat
              label="Remaining budget"
              animateNumber={remaining}
              format={(n) => `₹${money(n)}`}
              bad={spent > budget}
              icon={Wallet}
            />
            <Stat
              label="Budget utilization"
              value={budget > 0 ? `${utilization}%` : 'No budget'}
              bad={budget > 0 && spent > budget}
              icon={PieIcon}
            />
            <Stat
              label="Avg per trip day"
              animateNumber={avgPerDay}
              format={(n) => `₹${money(n)}`}
              icon={TrendingUp}
            />
            <Stat
              label="Top category"
              value={cats[0]?.name || 'None yet'}
              icon={Award}
            />
          </div>

          {!cats.length ? (
            <EmptyState
              icon={PieIcon}
              title="No expenses recorded yet"
              description="Add expenses inside a trip to see category breakdown, daily spending, and budget vs actual charts."
              action={
                <Link
                  className="button btn-sunset"
                  to={selectedId ? `/trips/${selectedId}/expenses` : '/trips'}
                >
                  {selectedId ? 'Add expense to this trip' : 'Open My Trips'}
                </Link>
              }
            />
          ) : (
            <>
              <div className="analytics-grid">
                <ChartCard title="Spending by category" subtitle="Share of total expenses">
                  <PieChart>
                    <Pie
                      data={cats}
                      dataKey="amount"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={90}
                      paddingAngle={2}
                      isAnimationActive={!reducedMotion}
                    >
                      {cats.map((c) => (
                        <Cell key={c.name} fill={getCategoryMeta(c.name).color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => `₹${money(val)}`}
                      contentStyle={tooltipStyle}
                    />
                    <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
                  </PieChart>
                </ChartCard>

                <ChartCard title="Budget vs actual" subtitle="Planned budget compared to total spent">
                  <BarChart
                    data={[
                      {
                        name: selectedTrip ? selectedTrip.title : 'All trips',
                        Budget: budget,
                        Spent: spent,
                      },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7DDCD" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#77776F' }} />
                    <YAxis width={64} tick={{ fontSize: 12, fill: '#77776F' }} tickFormatter={money} />
                    <Tooltip formatter={(val) => `₹${money(val)}`} contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
                    <Bar
                      dataKey="Budget"
                      fill="#263D30"
                      radius={[6, 6, 0, 0]}
                      isAnimationActive={!reducedMotion}
                    />
                    <Bar
                      dataKey="Spent"
                      fill={spent > budget ? '#A63A32' : '#71836B'}
                      radius={[6, 6, 0, 0]}
                      isAnimationActive={!reducedMotion}
                    />
                  </BarChart>
                </ChartCard>

                <ChartCard title="Daily spending" subtitle="Total expenses per day" wide>
                  <BarChart data={daily}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7DDCD" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tickFormatter={shortDate}
                      tick={{ fontSize: 12, fill: '#77776F' }}
                    />
                    <YAxis width={64} tick={{ fontSize: 12, fill: '#77776F' }} tickFormatter={money} />
                    <Tooltip
                      labelFormatter={(label) => prettyDay(label)}
                      formatter={(val) => [`₹${money(val)}`, 'Spent']}
                      contentStyle={tooltipStyle}
                    />
                    <Bar
                      dataKey="amount"
                      fill="#B67C51"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={48}
                      isAnimationActive={!reducedMotion}
                    />
                  </BarChart>
                </ChartCard>
              </div>

              <section className="card breakdown-card" aria-label="Category breakdown">
                <h2>Category breakdown</h2>
                <div className="breakdown-list">
                  {cats.map((c) => {
                    const meta = getCategoryMeta(c.name);
                    const Icon = meta.icon;
                    const pct = spent > 0 ? Math.round((c.amount / spent) * 100) : 0;
                    return (
                      <div key={c.name} className="breakdown-row">
                        <div className="breakdown-top">
                          <span className="cat-badge" style={{ color: meta.textColor, backgroundColor: meta.bg }}>
                            <Icon size={14} aria-hidden="true" />
                            <span>{c.name}</span>
                          </span>
                          <span className="breakdown-nums">
                            <strong>₹{money(c.amount)}</strong>
                            <span className="muted">({pct}%)</span>
                          </span>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{ width: `${pct}%`, background: meta.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}
