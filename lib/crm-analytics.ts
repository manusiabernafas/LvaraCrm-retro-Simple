import {
  ACTIVE_FUNNEL_STAGES,
  LEAD_SOURCES,
  LOST_REASONS,
  getStageStyle,
} from './crm-helpers';
import {
  CRMActivity,
  CRMUser,
  Lead,
  LeadSource,
  LeadStage,
  TargetConfig,
} from './crm-types';

export interface CRMAnalyticsSummary {
  activeLeadsCount: number;
  pipelineValue: number;
  weightedPipelineValue: number;
  wonCount: number;
  lostCount: number;
  winRate: number;
  wonValue: number;
  avgDealSize: number;
  avgSalesCycleDays: number;
  followUpsThisMonth: number;
  funnel: Array<{
    stage: LeadStage;
    count: number;
    value: number;
    conversionPct: number;
    color: string;
  }>;
  monthlyTrend: Array<{
    monthKey: string;
    label: string;
    leadsIn: number;
    dealsWon: number;
    wonValue: number;
  }>;
  sourceBreakdown: Array<{
    source: LeadSource;
    count: number;
    value: number;
    wonCount: number;
    winRate: number;
    sharePct: number;
    color: string;
  }>;
  teamLeaderboard: Array<{
    userId: string;
    name: string;
    title: string;
    leadsCount: number;
    activitiesCount: number;
    wonValue: number;
    monthlyTarget: number;
    achievementPct: number;
  }>;
  lostBreakdown: Array<{
    reason: string;
    count: number;
    value: number;
    sharePct: number;
  }>;
  topAccounts: Lead[];
}

const SOURCE_COLORS: Record<LeadSource, string> = {
  Instagram: '#7C3AED',
  Website: '#3B82F6',
  Referral: '#10B981',
  WhatsApp: '#F59E0B',
  'Event/Pameran': '#6366F1',
};

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function computeCRMAnalytics(
  leads: Lead[],
  activities: CRMActivity[],
  users: CRMUser[],
  targets: TargetConfig
): CRMAnalyticsSummary {
  const activeLeads = leads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost');
  const wonLeads = leads.filter((l) => l.stage === 'Won');
  const lostLeads = leads.filter((l) => l.stage === 'Lost');

  const pipelineValue = activeLeads.reduce((s, l) => s + l.value, 0);
  const weightedPipelineValue = activeLeads.reduce(
    (s, l) => s + Math.round((l.value * l.probability) / 100),
    0
  );
  const wonValue = wonLeads.reduce((s, l) => s + l.value, 0);
  const closedTotal = wonLeads.length + lostLeads.length;
  const winRate = closedTotal > 0 ? Math.round((wonLeads.length / closedTotal) * 100) : 0;
  const avgDealSize =
    wonLeads.length > 0 ? Math.round(wonValue / wonLeads.length) : 0;

  // Sales cycle days
  const cycleDays = wonLeads
    .map((l) => {
      if (!l.closedAt || !l.createdAt) return 24;
      const diff =
        (new Date(l.closedAt).getTime() - new Date(l.createdAt).getTime()) /
        (1000 * 60 * 60 * 24);
      return Math.max(1, Math.round(diff));
    })
    .filter((d) => !Number.isNaN(d));

  const avgSalesCycleDays =
    cycleDays.length > 0
      ? Math.round(cycleDays.reduce((s, d) => s + d, 0) / cycleDays.length)
      : 0;

  // Follow-ups in latest active month (2026-12 or current month)
  const latestMonthPrefix = new Date().toISOString().slice(0, 7);
  const followUpsThisMonth = activities.filter(
    (a) => a.date.startsWith(latestMonthPrefix) || a.date.startsWith('2026-12')
  ).length;

  // Sales Funnel
  const totalNonLost = leads.filter((l) => l.stage !== 'Lost').length || 1;
  const funnel = ACTIVE_FUNNEL_STAGES.map((stage) => {
    const matching = leads.filter((l) => l.stage === stage);
    const val = matching.reduce((s, l) => s + l.value, 0);
    return {
      stage,
      count: matching.length,
      value: val,
      conversionPct: Math.round((matching.length / totalNonLost) * 100),
      color: getStageStyle(stage).color,
    };
  });

  // Monthly Trend (last 5 months ending at 2026-12 or current month)
  const baseMonths = ['2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
  const currentMonthKey = new Date().toISOString().slice(0, 7);
  if (!baseMonths.includes(currentMonthKey) && currentMonthKey > '2026-12') {
    baseMonths.shift();
    baseMonths.push(currentMonthKey);
  }

  const monthlyTrend = baseMonths.map((mk) => {
    const [, mm] = mk.split('-');
    const monthIndex = Math.max(0, Math.min(11, parseInt(mm, 10) - 1));
    const leadsIn = leads.filter((l) => l.createdAt.startsWith(mk)).length;
    const wonInMonth = wonLeads.filter((l) => (l.closedAt || l.createdAt).startsWith(mk));
    return {
      monthKey: mk,
      label: MONTH_NAMES[monthIndex],
      leadsIn,
      dealsWon: wonInMonth.length,
      wonValue: wonInMonth.reduce((s, l) => s + l.value, 0),
    };
  });

  // Source Breakdown
  const totalLeadsCount = leads.length || 1;
  const sourceBreakdown = LEAD_SOURCES.map((source) => {
    const items = leads.filter((l) => l.source === source);
    const wonInSource = items.filter((l) => l.stage === 'Won').length;
    const closedInSource = items.filter(
      (l) => l.stage === 'Won' || l.stage === 'Lost'
    ).length;
    return {
      source,
      count: items.length,
      value: items.reduce((s, l) => s + l.value, 0),
      wonCount: wonInSource,
      winRate:
        closedInSource > 0 ? Math.round((wonInSource / closedInSource) * 100) : 0,
      sharePct: Math.round((items.length / totalLeadsCount) * 100),
      color: SOURCE_COLORS[source],
    };
  }).sort((a, b) => b.value - a.value);

  // Team Leaderboard
  const teamLeaderboard = users
    .map((u) => {
      const userLeads = leads.filter((l) => l.picId === u.id);
      const userWonValue = userLeads
        .filter((l) => l.stage === 'Won')
        .reduce((s, l) => s + l.value, 0);
      const userActivities = activities.filter((a) => a.createdById === u.id).length;
      const target = u.monthlyTarget || targets.monthlyRevenueTarget / 3;
      return {
        userId: u.id,
        name: u.name,
        title: u.title,
        leadsCount: userLeads.length,
        activitiesCount: userActivities,
        wonValue: userWonValue,
        monthlyTarget: target,
        achievementPct: target > 0 ? Math.round((userWonValue / target) * 100) : 0,
      };
    })
    .sort((a, b) => b.wonValue - a.wonValue);

  // Lost Breakdown
  const totalLost = lostLeads.length || 1;
  const lostBreakdown = LOST_REASONS.map((reason) => {
    const items = lostLeads.filter((l) => (l.lostReason || 'Harga') === reason);
    return {
      reason,
      count: items.length,
      value: items.reduce((s, l) => s + l.value, 0),
      sharePct: Math.round((items.length / totalLost) * 100),
    };
  });

  // Top 5 Accounts (Won + high-value active)
  const topAccounts = [...leads]
    .filter((l) => l.stage !== 'Lost')
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return {
    activeLeadsCount: activeLeads.length,
    pipelineValue,
    weightedPipelineValue,
    wonCount: wonLeads.length,
    lostCount: lostLeads.length,
    winRate,
    wonValue,
    avgDealSize,
    avgSalesCycleDays,
    followUpsThisMonth,
    funnel,
    monthlyTrend,
    sourceBreakdown,
    teamLeaderboard,
    lostBreakdown,
    topAccounts,
  };
}
