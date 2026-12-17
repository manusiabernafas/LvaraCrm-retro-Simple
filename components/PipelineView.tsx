'use client';

import React, { useMemo, useState } from 'react';
import {
  Kanban,
  Plus,
  Search,
  Table2,
  X,
} from 'lucide-react';
import {
  LEAD_SOURCES,
  LEAD_STAGES,
  LOST_REASONS,
  formatRupiah,
  formatRupiahCompact,
  getStageStyle,
  getTodayISO,
} from '@/lib/crm-helpers';
import {
  CRMUser,
  Lead,
  LeadSource,
  LeadStage,
  LostReason,
} from '@/lib/crm-types';

interface PipelineViewProps {
  leads: Lead[];
  users: CRMUser[];
  currentUser: CRMUser;
  onAddLead: (payload: Omit<Lead, 'id' | 'createdAt' | 'probability'>) => void;
  onUpdateStage: (leadId: string, stage: LeadStage, lostReason?: LostReason) => void;
  onSelectLead: (lead: Lead) => void;
}

export default function PipelineView({
  leads,
  users,
  currentUser,
  onAddLead,
  onUpdateStage,
  onSelectLead,
}: PipelineViewProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('Semua');
  const [sourceFilter, setSourceFilter] = useState<string>('Semua');
  const [picFilter, setPicFilter] = useState<string>('Semua');
  const [showAddModal, setShowAddModal] = useState(false);

  // Lost reason modal state
  const [lostTarget, setLostTarget] = useState<Lead | null>(null);
  const [selectedLostReason, setSelectedLostReason] = useState<LostReason>('Harga');

  // New Lead Form State
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Jakarta');
  const [industry, setIndustry] = useState('Teknologi & B2B');
  const [source, setSource] = useState<LeadSource>('Instagram');
  const [stage, setStage] = useState<LeadStage>('Lead Baru');
  const [value, setValue] = useState<number>(45_000_000);
  const [nextFollowUp, setNextFollowUp] = useState(getTodayISO());
  const [notes, setNotes] = useState('');

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      const matchSearch =
        !q ||
        l.companyName.toLowerCase().includes(q) ||
        l.contactName.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.industry.toLowerCase().includes(q);
      const matchStage = stageFilter === 'Semua' || l.stage === stageFilter;
      const matchSource = sourceFilter === 'Semua' || l.source === sourceFilter;
      const matchPic = picFilter === 'Semua' || l.picId === picFilter;
      return matchSearch && matchStage && matchSource && matchPic;
    });
  }, [leads, search, stageFilter, sourceFilter, picFilter]);

  const handleStageSelect = (lead: Lead, nextStage: LeadStage) => {
    if (nextStage === 'Lost') {
      setLostTarget(lead);
      return;
    }
    onUpdateStage(lead.id, nextStage);
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim()) return;
    onAddLead({
      companyName: companyName.trim(),
      contactName: contactName.trim(),
      phone: phone.trim() || '0812-0000-0000',
      email: email.trim() || 'kontak@perusahaan.co.id',
      city: city.trim() || 'Jakarta',
      industry: industry.trim() || 'Bisnis Umum',
      source,
      stage,
      value: Number(value) || 0,
      picId: currentUser.id,
      picName: currentUser.name,
      nextFollowUp: nextFollowUp || getTodayISO(),
      notes: notes.trim() || 'Prospek baru ditambahkan ke pipeline.',
    });
    setShowAddModal(false);
    setCompanyName('');
    setContactName('');
    setPhone('');
    setEmail('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-[#1E1B4B]">
            Sales Pipeline CRM
          </h2>
          <p className="text-xs text-[#4C4968]">
            Menampilkan <span className="font-semibold text-[#1E1B4B] tabular-nums">{filteredLeads.length}</span> dari <span className="tabular-nums">{leads.length}</span> prospek · Klik kartu untuk 360° Customer View
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Mode Switch */}
          <div className="inline-flex items-center rounded-xl border border-[#1E1B4B]/15 bg-[#F5F3FF] p-1">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                viewMode === 'kanban'
                  ? 'bg-white text-[#7C3AED] shadow-xs'
                  : 'text-[#4C4968] hover:text-[#1E1B4B]'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                viewMode === 'table'
                  ? 'bg-white text-[#7C3AED] shadow-xs'
                  : 'text-[#4C4968] hover:text-[#1E1B4B]'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              Tabel
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#6D28D9] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Tambah Prospek
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C4968]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari perusahaan, kontak, kota..."
            className="w-full rounded-xl border border-[#1E1B4B]/20 bg-white pl-9 pr-3 py-2 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
          />
        </div>

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
        >
          <option value="Semua">Semua Tahap</option>
          {LEAD_STAGES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
        >
          <option value="Semua">Semua Sumber Lead</option>
          {LEAD_SOURCES.map((src) => (
            <option key={src} value={src}>
              {src}
            </option>
          ))}
        </select>

        <select
          value={picFilter}
          onChange={(e) => setPicFilter(e.target.value)}
          className="rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
        >
          <option value="Semua">Semua PIC Sales</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </div>

      {/* Empty State */}
      {filteredLeads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#1E1B4B]/25 bg-white p-12 text-center">
          <p className="font-pixel text-xl font-bold text-[#1E1B4B]">
            Tidak ada prospek yang cocok
          </p>
          <p className="mt-1 text-sm text-[#4C4968]">
            Ubah kata kunci pencarian atau tambahkan prospek baru ke dalam pipeline.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStageFilter('Semua');
              setSourceFilter('Semua');
              setPicFilter('Semua');
            }}
            className="mt-4 rounded-xl border border-[#7C3AED] px-4 py-2 text-xs font-semibold text-[#7C3AED] hover:bg-[#F5F3FF]"
          >
            Reset Filter
          </button>
        </div>
      ) : viewMode === 'kanban' ? (
        /* Kanban View */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {LEAD_STAGES.filter((st) => stageFilter === 'Semua' || stageFilter === st).map(
            (colStage) => {
              const colLeads = filteredLeads.filter((l) => l.stage === colStage);
              const colValue = colLeads.reduce((sum, l) => sum + l.value, 0);
              const stMeta = getStageStyle(colStage);

              return (
                <div
                  key={colStage}
                  className="flex flex-col rounded-2xl border border-[#1E1B4B]/15 bg-white overflow-hidden"
                >
                  {/* Column Header */}
                  <div
                    className="flex items-center justify-between gap-2 border-b border-[#1E1B4B]/10 px-4 py-3"
                    style={{ backgroundColor: stMeta.bgTint }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="text-sm font-bold truncate"
                        style={{ color: stMeta.color }}
                      >
                        {colStage}
                      </span>
                      <span className="text-xs font-semibold text-[#4C4968] tabular-nums">
                        ({colLeads.length})
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#1E1B4B] tabular-nums whitespace-nowrap">
                      {formatRupiahCompact(colValue)}
                    </span>
                  </div>

                  {/* Cards */}
                  <div className="flex-1 space-y-2.5 p-3 bg-[#FAF9FF]/60 min-h-[160px]">
                    {colLeads.length === 0 ? (
                      <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-[#1E1B4B]/15 text-xs text-[#4C4968]">
                        Belum ada deal di tahap ini
                      </div>
                    ) : (
                      colLeads.map((lead) => (
                        <div
                          key={lead.id}
                          className="rounded-xl border border-[#1E1B4B]/15 bg-white p-3.5 transition hover:border-[#7C3AED]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectLead(lead)}
                              className="text-left font-bold text-sm text-[#1E1B4B] hover:text-[#7C3AED] transition line-clamp-1"
                            >
                              {lead.companyName}
                            </button>
                            <span className="text-xs font-bold text-[#7C3AED] tabular-nums shrink-0">
                              {lead.probability}%
                            </span>
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#4C4968]">
                            <span>{lead.contactName}</span>
                            <span aria-hidden="true">·</span>
                            <span>{lead.source}</span>
                            <span aria-hidden="true">·</span>
                            <span>{lead.city}</span>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#1E1B4B]/10 pt-2.5">
                            <div>
                              <div className="text-sm font-bold text-[#1E1B4B] tabular-nums">
                                {formatRupiahCompact(lead.value)}
                              </div>
                              <div className="text-[11px] text-[#4C4968] tabular-nums">
                                PIC: {lead.picName} · FU: {lead.nextFollowUp}
                              </div>
                            </div>

                            <select
                              aria-label={`Ubah tahap ${lead.companyName}`}
                              value={lead.stage}
                              onChange={(e) =>
                                handleStageSelect(lead, e.target.value as LeadStage)
                              }
                              className="rounded-lg border border-[#1E1B4B]/20 bg-[#F5F3FF] px-2 py-1 text-[11px] font-semibold text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                            >
                              {LEAD_STAGES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            }
          )}
        </div>
      ) : (
        /* Table View */
        <div className="overflow-x-auto rounded-2xl border border-[#1E1B4B]/15 bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1E1B4B]/15 bg-[#F5F3FF] text-xs font-bold text-[#1E1B4B]">
                <th className="px-4 py-3">Perusahaan & Kontak</th>
                <th className="px-4 py-3">Sumber</th>
                <th className="px-4 py-3">Tahap Pipeline</th>
                <th className="px-4 py-3 text-right">Nilai Deal</th>
                <th className="px-4 py-3 text-right">Prob.</th>
                <th className="px-4 py-3">Follow-Up</th>
                <th className="px-4 py-3">PIC</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E1B4B]/10 text-sm">
              {filteredLeads.map((lead) => {
                const stMeta = getStageStyle(lead.stage);
                return (
                  <tr
                    key={lead.id}
                    className="hover:bg-[#FAF9FF] transition-colors"
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectLead(lead)}
                        className="font-bold text-[#1E1B4B] hover:text-[#7C3AED] text-left"
                      >
                        {lead.companyName}
                      </button>
                      <div className="text-xs text-[#4C4968]">
                        {lead.contactName} · {lead.city}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#4C4968]">
                      {lead.source}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={lead.stage}
                        onChange={(e) =>
                          handleStageSelect(lead, e.target.value as LeadStage)
                        }
                        className="rounded-lg border px-2.5 py-1 text-xs font-bold"
                        style={{
                          color: stMeta.color,
                          borderColor: stMeta.borderTint,
                          backgroundColor: stMeta.bgTint,
                        }}
                      >
                        {LEAD_STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#1E1B4B] tabular-nums whitespace-nowrap">
                      {formatRupiah(lead.value)}
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-semibold text-[#4C4968] tabular-nums">
                      {lead.probability}%
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4C4968] tabular-nums whitespace-nowrap">
                      {lead.nextFollowUp}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#1E1B4B] whitespace-nowrap">
                      {lead.picName}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectLead(lead)}
                        className="text-xs font-bold text-[#7C3AED] hover:underline whitespace-nowrap"
                      >
                        Detail 360°
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Lost Reason Prompt Modal */}
      {lostTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B4B]/60 p-4">
          <div className="w-full max-w-sm rounded-2xl border-2 border-[#1E1B4B] bg-white p-5 pixel-shadow-indigo">
            <h3 className="font-pixel text-xl font-bold text-[#1E1B4B]">
              Alasan Deal Lost
            </h3>
            <p className="mt-1 text-xs text-[#4C4968]">
              Catat penyebab deal gagal untuk <span className="font-semibold text-[#1E1B4B]">{lostTarget.companyName}</span> agar masuk ke analisis konversi.
            </p>
            <select
              value={selectedLostReason}
              onChange={(e) => setSelectedLostReason(e.target.value as LostReason)}
              className="mt-3 w-full rounded-xl border border-[#1E1B4B]/25 bg-[#FAF9FF] px-3 py-2 text-sm font-medium text-[#1E1B4B]"
            >
              {LOST_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLostTarget(null)}
                className="rounded-xl border border-[#1E1B4B]/20 px-4 py-2 text-xs font-semibold text-[#4C4968]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateStage(lostTarget.id, 'Lost', selectedLostReason);
                  setLostTarget(null);
                }}
                className="rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-semibold text-white"
              >
                Tandai Lost
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B4B]/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border-2 border-[#1E1B4B] bg-[#FAF9FF] p-6 pixel-shadow-indigo max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#1E1B4B]/15 pb-3">
              <h3 className="font-pixel text-2xl font-bold text-[#1E1B4B]">
                Tambah Prospek Baru
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1.5 text-[#4C4968] hover:bg-white"
                aria-label="Tutup modal tambah prospek"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold text-[#1E1B4B]">Nama Perusahaan *</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Contoh: PT Sinar Abadi"
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1E1B4B]">Nama Kontak PIC *</label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Contoh: Bapak Arif"
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1E1B4B]">Telepon / WhatsApp</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812-3456-7890"
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1E1B4B]">Email Klien</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="arif@sinarabadi.co.id"
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1E1B4B]">Kota</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1E1B4B]">Industri</label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1E1B4B]">Estimasi Nilai Deal (Rp)</label>
                <input
                  type="number"
                  min={0}
                  value={value}
                  onChange={(e) => setValue(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B] tabular-nums"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1E1B4B]">Sumber Lead</label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value as LeadSource)}
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                >
                  {LEAD_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#1E1B4B]">Tahap Awal</label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as LeadStage)}
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                >
                  {LEAD_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#1E1B4B]">Jadwal Follow-Up</label>
                <input
                  type="date"
                  value={nextFollowUp}
                  onChange={(e) => setNextFollowUp(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B] tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-[#1E1B4B]">Catatan Kebutuhan</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Kebutuhan implementasi CRM atau permintaan khusus..."
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-[#1E1B4B]/20 px-4 py-2 text-xs font-semibold text-[#4C4968]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#7C3AED] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                >
                  Simpan Prospek
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
