'use client';

import React, { useMemo } from 'react';
import {
  Award,
  BarChart3,
  Clock,
  DollarSign,
  PhoneCall,
  TrendingUp,
  Users,
} from 'lucide-react';
import { computeCRMAnalytics } from '@/lib/crm-analytics';
import { formatRupiah, formatRupiahCompact } from '@/lib/crm-helpers';
import { CRMActivity, CRMUser, Lead, TargetConfig } from '@/lib/crm-types';

interface AnalyticsViewProps {
  leads: Lead[];
  activities: CRMActivity[];
  users: CRMUser[];
  targets: TargetConfig;
  onSelectLead: (lead: Lead) => void;
}

export default function AnalyticsView({
  leads,
  activities,
  users,
  targets,
  onSelectLead,
}: AnalyticsViewProps) {
  const analytics = useMemo(
    () => computeCRMAnalytics(leads, activities, users, targets),
    [leads, activities, users, targets]
  );

  const maxFunnelCount = Math.max(1, ...analytics.funnel.map((f) => f.count));
  const maxTrendBar = Math.max(
    1,
    ...analytics.monthlyTrend.flatMap((m) => [m.leadsIn, m.dealsWon])
  );
  const totalSourceCount = Math.max(
    1,
    analytics.sourceBreakdown.reduce((s, x) => s + x.count, 0)
  );

  // Donut segments calculation
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = analytics.sourceBreakdown.reduce<
    Array<{
      source: string;
      color: string;
      dashArray: string;
      dashOffset: number;
    }>
  >((acc, item) => {
    const prevUsed = acc.reduce(
      (sum, seg) => sum + parseFloat(seg.dashArray.split(' ')[0]),
      0
    );
    const len = (item.count / totalSourceCount) * circumference;
    acc.push({
      source: item.source,
      color: item.color,
      dashArray: `${len} ${circumference - len}`,
      dashOffset: -prevUsed,
    });
    return acc;
  }, []);

  const revenueTargetPct =
    targets.monthlyRevenueTarget > 0
      ? Math.round((analytics.wonValue / targets.monthlyRevenueTarget) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-[#1E1B4B]">
            Analitik CRM & Performa Pipeline
          </h2>
          <p className="text-xs text-[#4C4968]">
            Ringkasan konversi prospek, tren bulanan, efektivitas kanal, dan capaian target tim sales.
          </p>
        </div>
        <div className="text-xs text-[#4C4968] sm:text-right">
          <div>
            Target Closing: <span className="font-bold text-[#1E1B4B] tabular-nums">{formatRupiahCompact(targets.monthlyRevenueTarget)}</span>
          </div>
          <div className="tabular-nums">
            Tercapai: <span className="font-bold text-[#10B981]">{revenueTargetPct}%</span> ({formatRupiahCompact(analytics.wonValue)})
          </div>
        </div>
      </div>

      {/* 1. 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4C4968]">
            <span>Total Leads Aktif</span>
            <Users className="h-4 w-4 text-[#3B82F6]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E1B4B] tabular-nums">
            {analytics.activeLeadsCount} Prospek
          </div>
          <p className="mt-1 text-xs text-[#4C4968] tabular-nums">
            Dari total {leads.length} data · {analytics.wonCount} Won / {analytics.lostCount} Lost
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4C4968]">
            <span>Nilai Pipeline Aktif</span>
            <DollarSign className="h-4 w-4 text-[#7C3AED]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E1B4B] tabular-nums">
            {formatRupiahCompact(analytics.pipelineValue)}
          </div>
          <p className="mt-1 text-xs text-[#4C4968] tabular-nums">
            Tertimbang probabilitas: {formatRupiahCompact(analytics.weightedPipelineValue)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4C4968]">
            <span>Conversion Rate / Win Rate</span>
            <TrendingUp className="h-4 w-4 text-[#10B981]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#10B981] tabular-nums">
            {analytics.winRate}%
          </div>
          <p className="mt-1 text-xs text-[#4C4968] tabular-nums">
            Target Super Admin: {targets.targetWinRate}%
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4C4968]">
            <span>Rata-rata Nilai Deal (Avg Deal)</span>
            <BarChart3 className="h-4 w-4 text-[#7C3AED]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E1B4B] tabular-nums">
            {formatRupiahCompact(analytics.avgDealSize)}
          </div>
          <p className="mt-1 text-xs text-[#4C4968] tabular-nums">
            Total Won: {formatRupiahCompact(analytics.wonValue)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4C4968]">
            <span>Rata-rata Waktu Closing</span>
            <Clock className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E1B4B] tabular-nums">
            {analytics.avgSalesCycleDays} Hari
          </div>
          <p className="mt-1 text-xs text-[#4C4968]">
            Durasi rata-rata dari Lead Baru hingga Won
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4C4968]">
            <span>Total Follow-Up Bulan Ini</span>
            <PhoneCall className="h-4 w-4 text-[#7C3AED]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E1B4B] tabular-nums">
            {analytics.followUpsThisMonth} Aktivitas
          </div>
          <p className="mt-1 text-xs text-[#4C4968] tabular-nums">
            Total seluruh riwayat tercatat: {activities.length}
          </p>
        </div>
      </div>

      {/* 2 & 3: Sales Funnel + Monthly Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 2. Grafik Sales Funnel & Konversi per Tahap */}
        <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#1E1B4B]/10 pb-3">
            <div>
              <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
                Sales Funnel & Konversi Tahap
              </h3>
              <p className="text-xs text-[#4C4968]">
                Distribusi jumlah dan nilai deal di tiap tahap aktif
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {analytics.funnel.map((step) => {
              const widthPct = Math.max(12, Math.round((step.count / maxFunnelCount) * 100));
              return (
                <div key={step.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1E1B4B]">{step.stage}</span>
                    <span className="text-[#4C4968] tabular-nums">
                      <strong className="text-[#1E1B4B]">{step.count}</strong> deal ·{' '}
                      {formatRupiahCompact(step.value)} ({step.conversionPct}%)
                    </span>
                  </div>
                  <div className="h-6 w-full rounded-lg bg-[#F5F3FF] overflow-hidden border border-[#1E1B4B]/10">
                    <svg className="h-full w-full" preserveAspectRatio="none">
                      <rect
                        x="0"
                        y="0"
                        width={`${widthPct}%`}
                        height="100%"
                        fill={step.color}
                        rx="4"
                      />
                    </svg>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Tren Akuisisi Lead vs Closing Bulanan */}
        <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E1B4B]/10 pb-3">
            <div>
              <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
                Tren Akuisisi Lead vs Closing
              </h3>
              <p className="text-xs text-[#4C4968]">
                Perbandingan prospek masuk dan deal Won per bulan
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#1E1B4B]">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#7C3AED]" />
                Lead Masuk
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#1E1B4B]">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#10B981]" />
                Closing Won
              </span>
            </div>
          </div>

          <div className="mt-4">
            <svg
              viewBox="0 0 460 210"
              className="w-full h-52 overflow-visible"
              role="img"
              aria-label="Grafik tren akuisisi lead vs closing bulanan"
            >
              {/* Horizontal Gridlines */}
              {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
                const y = 170 - t * 140;
                return (
                  <line
                    key={i}
                    x1="36"
                    y1={y}
                    x2="444"
                    y2={y}
                    stroke="#1E1B4B"
                    strokeOpacity="0.08"
                    strokeDasharray="3 3"
                  />
                );
              })}

              {analytics.monthlyTrend.map((m, idx) => {
                const groupX = 56 + idx * 80;
                const hLeads = Math.max(4, Math.round((m.leadsIn / maxTrendBar) * 135));
                const hWon = Math.max(4, Math.round((m.dealsWon / maxTrendBar) * 135));
                return (
                  <g key={m.monthKey}>
                    {/* Leads In Bar */}
                    <rect
                      x={groupX}
                      y={170 - hLeads}
                      width="22"
                      height={hLeads}
                      rx="4"
                      fill="#7C3AED"
                    />
                    <text
                      x={groupX + 11}
                      y={170 - hLeads - 5}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#1E1B4B"
                    >
                      {m.leadsIn}
                    </text>

                    {/* Deals Won Bar */}
                    <rect
                      x={groupX + 26}
                      y={170 - hWon}
                      width="22"
                      height={hWon}
                      rx="4"
                      fill="#10B981"
                    />
                    <text
                      x={groupX + 37}
                      y={170 - hWon - 5}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#10B981"
                    >
                      {m.dealsWon}
                    </text>

                    {/* Month Label */}
                    <text
                      x={groupX + 24}
                      y="192"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="600"
                      fill="#4C4968"
                    >
                      {m.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* 4 & 5: Lead Source Breakdown + Team Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 4. Analisis Sumber Lead */}
        <div className="lg:col-span-5 rounded-2xl border border-[#1E1B4B]/15 bg-white p-5">
          <div className="border-b border-[#1E1B4B]/10 pb-3">
            <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
              Analisis Sumber Lead
            </h3>
            <p className="text-xs text-[#4C4968]">
              Proporsi kanal akuisisi dan tingkat kemenangan deal
            </p>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row items-center gap-5">
            <svg viewBox="0 0 150 150" className="w-36 h-36 shrink-0">
              <circle
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke="#F5F3FF"
                strokeWidth="22"
              />
              <g transform="rotate(-90 75 75)">
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.source}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="22"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                  />
                ))}
              </g>
              <text
                x="75"
                y="72"
                textAnchor="middle"
                fontSize="18"
                fontWeight="800"
                fill="#1E1B4B"
              >
                {leads.length}
              </text>
              <text
                x="75"
                y="88"
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#4C4968"
              >
                Total Leads
              </text>
            </svg>

            <div className="w-full space-y-2 text-xs">
              {analytics.sourceBreakdown.map((src) => (
                <div
                  key={src.source}
                  className="flex items-center justify-between gap-2 border-b border-[#1E1B4B]/5 pb-1.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: src.color }}
                    />
                    <span className="font-semibold text-[#1E1B4B] truncate">
                      {src.source}
                    </span>
                  </div>
                  <div className="text-right tabular-nums shrink-0 text-[#4C4968]">
                    <span className="font-bold text-[#1E1B4B]">{src.count}</span> ({src.sharePct}%) ·{' '}
                    <span className="text-[#10B981] font-semibold">Win {src.winRate}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5. Leaderboard Performa Tim */}
        <div className="lg:col-span-7 rounded-2xl border border-[#1E1B4B]/15 bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#1E1B4B]/10 pb-3">
            <div>
              <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
                Leaderboard Performa Tim Sales
              </h3>
              <p className="text-xs text-[#4C4968]">
                Capaian nilai deal Won dibandingkan target bulanan per PIC
              </p>
            </div>
            <Award className="h-5 w-5 text-[#7C3AED]" />
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#1E1B4B]/10 text-[#4C4968]">
                  <th className="py-2 pr-3">Nama PIC</th>
                  <th className="py-2 px-2 text-right">Prospek</th>
                  <th className="py-2 px-2 text-right">Follow-Up</th>
                  <th className="py-2 px-2 text-right">Nilai Won</th>
                  <th className="py-2 pl-3 text-right">Capaian Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E1B4B]/10">
                {analytics.teamLeaderboard.map((rep, idx) => (
                  <tr key={rep.userId}>
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-[#1E1B4B]">
                        {idx + 1}. {rep.name}
                      </div>
                      <div className="text-[11px] text-[#4C4968]">{rep.title}</div>
                    </td>
                    <td className="py-2.5 px-2 text-right font-semibold text-[#1E1B4B] tabular-nums">
                      {rep.leadsCount}
                    </td>
                    <td className="py-2.5 px-2 text-right font-semibold text-[#4C4968] tabular-nums">
                      {rep.activitiesCount}
                    </td>
                    <td className="py-2.5 px-2 text-right font-bold text-[#1E1B4B] tabular-nums whitespace-nowrap">
                      {formatRupiahCompact(rep.wonValue)}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <div className="hidden sm:block h-2 w-16 rounded-full bg-[#F5F3FF] overflow-hidden">
                          <div
                            className="h-full bg-[#7C3AED]"
                            style={{ width: `${Math.min(100, rep.achievementPct)}%` }}
                          />
                        </div>
                        <span
                          className={`font-bold tabular-nums ${
                            rep.achievementPct >= 75
                              ? 'text-[#10B981]'
                              : 'text-[#7C3AED]'
                          }`}
                        >
                          {rep.achievementPct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 6. Analisis Alasan Lost & Pelanggan Bernilai Tinggi */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Lost Reasons */}
        <div className="lg:col-span-5 rounded-2xl border border-[#1E1B4B]/15 bg-white p-5">
          <div className="border-b border-[#1E1B4B]/10 pb-3">
            <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
              Analisis Alasan Deal Lost
            </h3>
            <p className="text-xs text-[#4C4968]">
              Evaluasi faktor penyebab deal gagal untuk perbaikan strategi
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {analytics.lostBreakdown.map((item) => (
              <div key={item.reason} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1E1B4B]">{item.reason}</span>
                  <span className="text-[#4C4968] tabular-nums">
                    {item.count} deal · {formatRupiahCompact(item.value)} ({item.sharePct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#FEF2F2] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#EF4444]"
                    style={{ width: `${Math.max(4, item.sharePct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top 5 Accounts */}
        <div className="lg:col-span-7 rounded-2xl border border-[#1E1B4B]/15 bg-white p-5">
          <div className="border-b border-[#1E1B4B]/10 pb-3">
            <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
              Top 5 Pelanggan Bernilai Tinggi
            </h3>
            <p className="text-xs text-[#4C4968]">
              Akun dengan kontribusi nilai kontrak & potensi pipeline terbesar
            </p>
          </div>

          <div className="mt-3 divide-y divide-[#1E1B4B]/10">
            {analytics.topAccounts.map((acc, idx) => (
              <div
                key={acc.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectLead(acc)}
                    className="text-left text-sm font-bold text-[#1E1B4B] hover:text-[#7C3AED] truncate"
                  >
                    {idx + 1}. {acc.companyName}
                  </button>
                  <div className="text-xs text-[#4C4968]">
                    {acc.industry} · PIC: {acc.picName} · Tahap: {acc.stage}
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-sm font-extrabold text-[#1E1B4B]">
                    {formatRupiah(acc.value)}
                  </div>
                  <div className="text-[11px] font-semibold text-[#7C3AED]">
                    Prob. {acc.probability}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
