/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import {
  visitorService,
  VisitorAnalyticsData,
  VisitorSessionGroup,
} from '@app/services/visitorService';
import { Input } from '@app/components/ui/input';
import {
  Table,
  TableHead,
  TableHeader,
  TableRow,
} from '@app/components/ui/table';
import { Flag, Globe, FileText, RefreshCw, Search } from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export const Route = createFileRoute('/admin/visitors/')({
  component: AdminVisitors,
});

function parseBrowserAndOS(ua: string): { browser: string; os: string } {
  if (!ua) return { browser: 'Unknown', os: 'Unknown' };

  let browser = 'Browser';
  if (/Instagram/i.test(ua)) browser = 'Instagram';
  else if (/FBAN|FBAV|FB_IAB/i.test(ua)) browser = 'Facebook';
  else if (/LinkedInApp/i.test(ua)) browser = 'LinkedIn';
  else if (/Twitter|X\//i.test(ua)) browser = 'X In-App';
  else if (/EdgA?|EdgiOS/i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/SamsungBrowser/i.test(ua)) browser = 'Samsung';
  else if (/Firefox|FxiOS/i.test(ua)) browser = 'Firefox';
  else if (/CriOS|Chrome\//i.test(ua)) browser = 'Chrome';
  else if (/Safari\//i.test(ua)) browser = 'Safari';
  else if (/bot|crawl|spider|headless|slurp/i.test(ua)) browser = 'Crawler';

  let os = '';
  if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/CrOS/i.test(ua)) os = 'ChromeOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return { browser, os };
}

function getSessionLabel(session: VisitorSessionGroup): string {
  const { browser, os } = parseBrowserAndOS(session.user_agent || '');
  return os ? `${browser} · ${os}` : browser;
}

const chartTooltipStyle = {
  backgroundColor: '#0d1117',
  border: '1px solid #1e2430',
  borderRadius: '0.5rem',
  fontSize: '11px',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  color: '#d9d7d3',
};

function AdminVisitors() {
  const [data, setData] = useState<VisitorAnalyticsData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchData(false);
  }, []);

  async function fetchData(refresh = false) {
    if (refresh) setIsRefreshing(true);
    else setIsLoading(true);
    try {
      const analytics = await visitorService.getAnalytics();
      setData(analytics);
    } catch (error) {
      console.error('Error fetching visitor analytics:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  const sessions = data?.sessions || [];
  const filteredSessions = sessions.filter((session) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const label = getSessionLabel(session).toLowerCase();
    return (
      label.includes(term) ||
      (session.user_agent || '').toLowerCase().includes(term) ||
      (session.country_name || '').toLowerCase().includes(term) ||
      (session.last_page || '').toLowerCase().includes(term) ||
      (session.session_id || '').toLowerCase().includes(term)
    );
  });

  const countries = (data?.countries || []).slice(0, 12);
  const topPages = data?.topPages || [];
  const topReferrers = data?.topReferrers || [];
  const maxPageHits = topPages[0]?.hits || 1;
  const maxRefHits = topReferrers[0]?.hits || 1;

  if (isLoading) {
    return (
      <div className="space-y-4 py-8">
        <div className="h-6 w-48 bg-light-subtle/10 dark:bg-[#131721] rounded animate-pulse" />
        <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-white dark:bg-[#0a0e14] border border-light-border dark:border-[#1e2430] rounded-xl animate-pulse"
            />
          ))}
        </div>
        <div className="h-64 bg-white dark:bg-[#0a0e14] border border-light-border dark:border-[#1e2430] rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-light-border dark:border-[#1e2430]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-cyan-500/10 dark:bg-[#39bae6]/15 text-cyan-800 dark:text-[#39bae6] border border-cyan-500/20">
              TELEMETRY &amp; TRAFFIC
            </span>
            <span className="text-xs font-mono text-light-subtle dark:text-[#8a9199]">
              {data?.totalVisits || 0} Total Pageviews
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-light-text dark:text-[#bfbdb6]">
            Visitor Telemetry
          </h1>
          <p className="text-xs text-light-subtle dark:text-[#8a9199]">
            Site-wide traffic trends, normalized countries, top pages, external referrers, and reader sessions.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-60">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-light-subtle dark:text-[#8a9199]" />
            <Input
              placeholder="Search browser, country, page..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 text-xs bg-white dark:bg-[#0a0e14] border-light-border dark:border-[#1e2430]"
            />
          </div>
          <button
            type="button"
            onClick={() => fetchData(true)}
            disabled={isRefreshing}
            title="Refresh telemetry"
            className="p-2 rounded-lg border border-light-border dark:border-[#1e2430] bg-white dark:bg-[#0a0e14] text-light-subtle dark:text-[#8a9199] hover:text-[#e6b450] hover:border-[#e6b450]/40 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <div className="bg-white dark:bg-[#0a0e14] rounded-xl border border-light-border dark:border-[#1e2430] p-4 sm:p-5 shadow-xs">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">
            Reader Sessions
          </span>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-emerald-600 dark:text-[#7ee0a3] mt-1">
            ≈{data?.readerSessions || 0}
          </p>
          <p className="text-[10px] font-mono text-light-subtle dark:text-[#8a9199] mt-1">
            {data?.v2Sessions || 0} v2 browsers + ≈{data?.legacyUnique || 0} legacy est.
          </p>
        </div>

        <div className="bg-white dark:bg-[#0a0e14] rounded-xl border border-light-border dark:border-[#1e2430] p-4 sm:p-5 shadow-xs">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">
            Last 7 Days
          </span>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-amber-600 dark:text-[#e6b450] mt-1">
            {data?.last7d?.sessions || 0}
          </p>
          <p className="text-[10px] font-mono text-light-subtle dark:text-[#8a9199] mt-1">
            readers · {data?.last7d?.hits || 0} pageviews
          </p>
        </div>

        <div className="bg-white dark:bg-[#0a0e14] rounded-xl border border-light-border dark:border-[#1e2430] p-4 sm:p-5 shadow-xs">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">
            Today (UTC)
          </span>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-blue-600 dark:text-[#39bae6] mt-1">
            {data?.today?.sessions || 0}
          </p>
          <p className="text-[10px] font-mono text-light-subtle dark:text-[#8a9199] mt-1">
            readers · {data?.today?.hits || 0} pageviews
          </p>
        </div>

        <div className="bg-white dark:bg-[#0a0e14] rounded-xl border border-light-border dark:border-[#1e2430] p-4 sm:p-5 shadow-xs">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">
            Total Pageviews
          </span>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-indigo-600 dark:text-[#d2a6ff] mt-1">
            {data?.totalVisits || 0}
          </p>
          <p className="text-[10px] font-mono text-light-subtle dark:text-[#8a9199] mt-1">
            all-time recorded loads
          </p>
        </div>
      </div>

      {/* 30-Day Trend Chart */}
      <div className="bg-white dark:bg-[#0a0e14] rounded-xl border border-light-border dark:border-[#1e2430] p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">
            30-Day Traffic Trend
          </h3>
          <div className="flex items-center gap-4 text-[10px] font-mono text-light-subtle dark:text-[#8a9199]">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#39bae6]" /> Pageviews
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#7ee0a3]" /> Readers
            </span>
          </div>
        </div>
        <div className="h-48 sm:h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data?.dailyTrend || []}
              margin={{ top: 8, right: 10, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="visitsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#39bae6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#39bae6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="readersGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7ee0a3" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7ee0a3" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2430" opacity={0.4} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: '#8a9199' }}
                interval="preserveStartEnd"
                minTickGap={24}
              />
              <YAxis tick={{ fontSize: 10, fill: '#8a9199' }} allowDecimals={false} width={34} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Area
                type="monotone"
                dataKey="visits"
                name="Pageviews"
                stroke="#39bae6"
                strokeWidth={2}
                fill="url(#visitsGrad)"
              />
              <Area
                type="monotone"
                dataKey="readers"
                name="Readers"
                stroke="#7ee0a3"
                strokeWidth={2}
                fill="url(#readersGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Country Chart + Top Pages / Top Referrers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Normalized Countries */}
        <div className="bg-white dark:bg-[#0a0e14] rounded-xl border border-light-border dark:border-[#1e2430] p-4 sm:p-5 shadow-xs">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-light-subtle dark:text-[#8a9199] mb-4">
            Visitors by Country
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={countries}
                margin={{ top: 8, right: 10, left: -12, bottom: 36 }}
              >
                <XAxis
                  dataKey="country"
                  tick={{ fontSize: 10, fill: '#8a9199' }}
                  interval={0}
                  angle={-35}
                  textAnchor="end"
                  height={54}
                />
                <YAxis tick={{ fontSize: 10, fill: '#8a9199' }} width={36} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Bar
                  dataKey="count"
                  name="Visits"
                  fill="#39bae6"
                  maxBarSize={28}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Pages & External Referrers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Top Pages */}
          <div className="bg-white dark:bg-[#0a0e14] rounded-xl border border-light-border dark:border-[#1e2430] p-4 sm:p-5 shadow-xs flex flex-col">
            <div className="flex items-center gap-1.5 mb-3">
              <FileText className="w-3.5 h-3.5 text-[#e6b450]" />
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">
                Top Pages
              </h3>
            </div>
            <div className="space-y-2.5 flex-1">
              {topPages.length === 0 ? (
                <p className="text-xs font-mono text-light-subtle dark:text-[#8a9199]">No page data yet.</p>
              ) : (
                topPages.slice(0, 7).map((item) => (
                  <div key={item.page} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono gap-2">
                      <span className="truncate text-light-text dark:text-[#d9d7d3]">{item.page}</span>
                      <span className="text-light-subtle dark:text-[#8a9199] shrink-0">{item.hits}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-light-subtle/10 dark:bg-[#131721] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#e6b450]/80"
                        style={{ width: `${Math.max(4, (item.hits / maxPageHits) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top External Referrers */}
          <div className="bg-white dark:bg-[#0a0e14] rounded-xl border border-light-border dark:border-[#1e2430] p-4 sm:p-5 shadow-xs flex flex-col">
            <div className="flex items-center gap-1.5 mb-3">
              <Globe className="w-3.5 h-3.5 text-[#7ee0a3]" />
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">
                Top Referrers
              </h3>
            </div>
            <div className="space-y-2.5 flex-1">
              {topReferrers.length === 0 ? (
                <p className="text-xs font-mono text-light-subtle dark:text-[#8a9199]">No external referrers yet.</p>
              ) : (
                topReferrers.slice(0, 7).map((item) => (
                  <div key={item.source} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono gap-2">
                      <span className="truncate text-light-text dark:text-[#d9d7d3]">{item.source}</span>
                      <span className="text-light-subtle dark:text-[#8a9199] shrink-0">{item.hits}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-light-subtle/10 dark:bg-[#131721] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#7ee0a3]/80"
                        style={{ width: `${Math.max(4, (item.hits / maxRefHits) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grouped Visitor Sessions Table */}
      <div className="bg-white dark:bg-[#0a0e14] rounded-xl border border-light-border dark:border-[#1e2430] shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-light-border dark:border-[#1e2430] bg-light-background/60 dark:bg-[#131721]/50 flex items-center justify-between">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">
            Recent Reader Sessions ({filteredSessions.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <Table className="text-xs">
            <TableHeader>
              <TableRow className="border-b border-light-border dark:border-[#1e2430] bg-light-background/60 dark:bg-[#131721]/50">
                <TableHead className="text-xs font-mono font-semibold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">Browser &amp; OS</TableHead>
                <TableHead className="text-xs font-mono font-semibold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">Location</TableHead>
                <TableHead className="text-xs font-mono font-semibold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">Last Page</TableHead>
                <TableHead className="text-xs font-mono font-semibold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">Hits</TableHead>
                <TableHead className="text-xs font-mono font-semibold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">Pages</TableHead>
                <TableHead className="text-xs font-mono font-semibold uppercase tracking-wider text-light-subtle dark:text-[#8a9199]">Last Seen</TableHead>
              </TableRow>
            </TableHeader>
            <tbody className="divide-y divide-light-border/60 dark:divide-[#1e2430]/60">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-xs font-mono text-light-subtle dark:text-[#8a9199]">
                    No sessions recorded matching query
                  </td>
                </tr>
              ) : (
                filteredSessions.map((session) => (
                  <tr key={session.session_id} className="hover:bg-light-subtle/5 dark:hover:bg-[#131721]/50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-light-subtle/10 dark:bg-[#131721] text-light-text dark:text-[#d9d7d3] border border-light-border dark:border-[#1e2430]">
                          {getSessionLabel(session)}
                        </span>
                        {session.scheme === 'legacy' && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase text-amber-700 dark:text-[#e6b450]/80 bg-amber-500/10">
                            legacy
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1 text-light-text dark:text-[#bfbdb6]">
                        <Flag className="w-3 h-3 text-light-subtle dark:text-[#8a9199]" />
                        <span>{session.country_name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-light-subtle dark:text-[#8a9199] max-w-[160px] truncate">
                      {session.last_page || '/'}
                    </td>
                    <td className="px-4 py-3 font-mono text-light-text dark:text-[#bfbdb6]">
                      {session.hits}
                    </td>
                    <td className="px-4 py-3 font-mono text-light-subtle dark:text-[#8a9199]">
                      {session.pages}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-light-subtle dark:text-[#8a9199]">
                      {new Date(session.last_seen).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
}
