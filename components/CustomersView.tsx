'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  MessageSquarePlus,
  Search,
} from 'lucide-react';
import {
  ACTIVITY_TYPES,
  formatRupiah,
  getStageStyle,
} from '@/lib/crm-helpers';
import { ActivityType, CRMActivity, Lead } from '@/lib/crm-types';

interface CustomersViewProps {
  leads: Lead[];
  activities: CRMActivity[];
  onSelectLead: (lead: Lead) => void;
  onAddActivity: (payload: {
    leadId: string;
    companyName: string;
    type: ActivityType;
    summary: string;
    outcome: string;
  }) => void;
}

export default function CustomersView({
  leads,
  activities,
  onSelectLead,
  onAddActivity,
}: CustomersViewProps) {
  const [search, setSearch] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState(leads[0]?.id || '');
  const [actType, setActType] = useState<ActivityType>('Telepon');
  const [summary, setSummary] = useState('');
  const [outcome, setOutcome] = useState('');

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.companyName.toLowerCase().includes(q) ||
        l.contactName.toLowerCase().includes(q) ||
        l.industry.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
    );
  }, [leads, search]);

  const handleQuickLog = (e: React.FormEvent) => {
    e.preventDefault();
    const target = leads.find((l) => l.id === selectedLeadId) || leads[0];
    if (!target || !summary.trim()) return;
    onAddActivity({
      leadId: target.id,
      companyName: target.companyName,
      type: actType,
      summary: summary.trim(),
      outcome: outcome.trim() || 'Follow-up selesai dicatat',
    });
    setSummary('');
    setOutcome('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-[#1E1B4B]">
            Database Pelanggan & Log Aktivitas
          </h2>
          <p className="text-xs text-[#4C4968]">
            Direktori akun B2B dan riwayat komunikasi telepon, WhatsApp, email, serta meeting.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C4968]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari akun atau industri..."
            className="w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] pl-9 pr-3 py-2 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
          />
        </div>
      </div>

      {/* Main 2-column grid: Customer Directory + Global Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Customer Directory (7 cols) */}
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#1E1B4B]/15 bg-white">
          <div className="flex items-center justify-between border-b border-[#1E1B4B]/10 px-5 py-3.5">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
              <Building2 className="h-4 w-4 text-[#7C3AED]" />
              Daftar Akun Pelanggan ({filteredLeads.length})
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E1B4B]/10 bg-[#F5F3FF] text-xs font-bold text-[#1E1B4B]">
                  <th className="px-4 py-2.5">Perusahaan</th>
                  <th className="px-4 py-2.5">Kontak & Kota</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Nilai</th>
                  <th className="px-4 py-2.5 text-right">Log</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E1B4B]/10 text-xs">
                {filteredLeads.map((lead) => {
                  const st = getStageStyle(lead.stage);
                  const actCount = activities.filter((a) => a.leadId === lead.id).length;
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => onSelectLead(lead)}
                      className="cursor-pointer hover:bg-[#FAF9FF] transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="font-bold text-sm text-[#1E1B4B]">
                          {lead.companyName}
                        </div>
                        <div className="text-[#4C4968]">{lead.industry}</div>
                      </td>
                      <td className="px-4 py-3 text-[#4C4968]">
                        <div className="font-medium text-[#1E1B4B]">{lead.contactName}</div>
                        <div>
                          {lead.phone} · {lead.city}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="font-bold"
                          style={{ color: st.color }}
                        >
                          {lead.stage}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-[#1E1B4B] tabular-nums whitespace-nowrap">
                        {formatRupiah(lead.value)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#7C3AED] tabular-nums">
                        {actCount}x
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Quick Log Form + Activity Stream (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleQuickLog}
            className="rounded-2xl border border-[#7C3AED]/35 bg-[#F5F3FF] p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
              <MessageSquarePlus className="h-4 w-4 text-[#7C3AED]" />
              Catat Log Aktivitas Cepat
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={selectedLeadId}
                onChange={(e) => setSelectedLeadId(e.target.value)}
                className="rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-xs font-medium text-[#1E1B4B]"
              >
                {leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.companyName}
                  </option>
                ))}
              </select>

              <select
                value={actType}
                onChange={(e) => setActType(e.target.value as ActivityType)}
                className="rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-xs font-semibold text-[#1E1B4B]"
              >
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Ringkasan komunikasi atau kebutuhan pelanggan..."
              className="w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
            />

            <div className="flex gap-2">
              <input
                type="text"
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                placeholder="Tindak lanjut / hasil (opsional)"
                className="flex-1 rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-xs text-[#1E1B4B]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] whitespace-nowrap shrink-0"
              >
                Catat
              </button>
            </div>
          </form>

          {/* Activity Feed */}
          <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
            <div className="flex items-center justify-between border-b border-[#1E1B4B]/10 pb-3">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
                <Activity className="h-4 w-4 text-[#7C3AED]" />
                Log Aktivitas Terbaru ({activities.length})
              </span>
            </div>

            <div className="mt-3 max-h-[460px] space-y-2.5 overflow-y-auto pr-1">
              {activities.map((act) => {
                const relatedLead = leads.find((l) => l.id === act.leadId);
                return (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[#1E1B4B]/10 bg-[#FAF9FF] p-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#7C3AED]">{act.type}</span>
                      <span className="text-[#4C4968] tabular-nums">{act.date}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => relatedLead && onSelectLead(relatedLead)}
                      className="mt-0.5 text-left text-xs font-bold text-[#1E1B4B] hover:text-[#7C3AED]"
                    >
                      {act.companyName}
                    </button>
                    <p className="mt-1 text-xs text-[#4C4968] leading-relaxed">
                      {act.summary}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#4C4968]">
                      <span>Oleh: {act.createdByName}</span>
                      <span className="font-medium text-[#10B981] truncate max-w-[180px]">
                        {act.outcome}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
