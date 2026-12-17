'use client';

import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  ACTIVITY_TYPES,
  LEAD_STAGES,
  LOST_REASONS,
  formatRupiah,
  getStageStyle,
} from '@/lib/crm-helpers';
import {
  ActivityType,
  CRMActivity,
  CRMUser,
  Lead,
  LeadStage,
  LostReason,
} from '@/lib/crm-types';

interface Customer360DrawerProps {
  lead: Lead | null;
  activities: CRMActivity[];
  users: CRMUser[];
  currentUser: CRMUser;
  onClose: () => void;
  onUpdateStage: (leadId: string, stage: LeadStage, lostReason?: LostReason) => void;
  onUpdateDetails: (leadId: string, patch: Partial<Lead>) => void;
  onReassignLead: (leadId: string, picId: string) => void;
  onDeleteLead: (leadId: string) => void;
  onAddActivity: (payload: {
    leadId: string;
    companyName: string;
    type: ActivityType;
    summary: string;
    outcome: string;
  }) => void;
}

export default function Customer360Drawer({
  lead,
  activities,
  users,
  currentUser,
  onClose,
  onUpdateStage,
  onUpdateDetails,
  onReassignLead,
  onDeleteLead,
  onAddActivity,
}: Customer360DrawerProps) {
  const [actType, setActType] = useState<ActivityType>('WhatsApp');
  const [actSummary, setActSummary] = useState('');
  const [actOutcome, setActOutcome] = useState('');
  const [pendingLost, setPendingLost] = useState(false);
  const [lostReason, setLostReason] = useState<LostReason>('Harga');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!lead) return null;

  const leadActivities = activities.filter((a) => a.leadId === lead.id);
  const stageStyle = getStageStyle(lead.stage);
  const isSuperAdmin = currentUser.role === 'super_admin';

  const handleStageChange = (nextStage: LeadStage) => {
    if (nextStage === 'Lost') {
      setPendingLost(true);
      return;
    }
    setPendingLost(false);
    onUpdateStage(lead.id, nextStage);
  };

  const handleConfirmLost = () => {
    onUpdateStage(lead.id, 'Lost', lostReason);
    setPendingLost(false);
  };

  const handleSubmitActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actSummary.trim()) return;
    onAddActivity({
      leadId: lead.id,
      companyName: lead.companyName,
      type: actType,
      summary: actSummary.trim(),
      outcome: actOutcome.trim() || 'Tindak lanjut tercatat',
    });
    setActSummary('');
    setActOutcome('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1E1B4B]/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-2xl flex-col bg-[#FAF9FF] border-l-2 border-[#1E1B4B] overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#1E1B4B]/15 bg-white px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C4968]">
              <span className="font-semibold text-[#7C3AED]">360° Customer View</span>
              <span aria-hidden="true">·</span>
              <span>{lead.industry}</span>
              <span aria-hidden="true">·</span>
              <span>Sumber: {lead.source}</span>
            </div>
            <h2 className="mt-1 font-pixel text-2xl font-bold text-[#1E1B4B] truncate">
              {lead.companyName}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-[#4C4968]">
              <span className="inline-flex items-center gap-1">
                <User className="h-3.5 w-3.5 text-[#7C3AED]" />
                {lead.contactName}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Phone className="h-3.5 w-3.5 text-[#7C3AED]" />
                {lead.phone}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#7C3AED]" />
                {lead.city}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#1E1B4B]/20 p-2 text-[#1E1B4B] hover:bg-[#F5F3FF]"
            aria-label="Tutup panel detail pelanggan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Deal Snapshot */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
            <div>
              <span className="text-xs font-medium text-[#4C4968]">Nilai Estimasi Deal</span>
              <div className="mt-1 text-lg font-bold text-[#1E1B4B] tabular-nums">
                {formatRupiah(lead.value)}
              </div>
            </div>
            <div>
              <span className="text-xs font-medium text-[#4C4968]">Tahap Pipeline</span>
              <div className="mt-1 flex items-center gap-2">
                <select
                  value={lead.stage}
                  onChange={(e) => handleStageChange(e.target.value as LeadStage)}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs font-bold focus:outline-none"
                  style={{
                    color: stageStyle.color,
                    borderColor: stageStyle.borderTint,
                    backgroundColor: stageStyle.bgTint,
                  }}
                >
                  {LEAD_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <span className="text-xs font-medium text-[#4C4968]">Probabilitas & Jadwal</span>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-sm font-bold text-[#1E1B4B] tabular-nums">
                  {lead.probability}%
                </span>
                <span aria-hidden="true" className="text-[#4C4968]">·</span>
                <input
                  type="date"
                  value={lead.nextFollowUp}
                  onChange={(e) =>
                    onUpdateDetails(lead.id, { nextFollowUp: e.target.value })
                  }
                  className="rounded-lg border border-[#1E1B4B]/20 px-2 py-1 text-xs text-[#1E1B4B] tabular-nums"
                />
              </div>
            </div>
          </div>

          {pendingLost && (
            <div className="rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-4">
              <p className="text-xs font-bold text-[#EF4444]">
                Pilih Alasan Deal Lost untuk {lead.companyName}:
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <select
                  value={lostReason}
                  onChange={(e) => setLostReason(e.target.value as LostReason)}
                  className="rounded-lg border border-[#EF4444]/40 bg-white px-3 py-1.5 text-xs font-medium text-[#1E1B4B]"
                >
                  {LOST_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleConfirmLost}
                  className="rounded-lg bg-[#EF4444] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  Konfirmasi Lost
                </button>
                <button
                  type="button"
                  onClick={() => setPendingLost(false)}
                  className="rounded-lg border border-[#1E1B4B]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#4C4968]"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          {/* Contact & PIC Governance */}
          <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-xs text-[#4C4968]">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#7C3AED]" />
                  {lead.email}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="h-3.5 w-3.5 text-[#7C3AED]" />
                  Masuk: {lead.createdAt}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#4C4968]">PIC:</span>
                {isSuperAdmin ? (
                  <select
                    value={lead.picId}
                    onChange={(e) => onReassignLead(lead.id, e.target.value)}
                    className="rounded-lg border border-[#7C3AED]/40 bg-[#F5F3FF] px-2.5 py-1 text-xs font-semibold text-[#1E1B4B]"
                  >
                    {users
                      .filter((u) => u.active)
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                  </select>
                ) : (
                  <span className="text-xs font-semibold text-[#1E1B4B]">
                    {lead.picName}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#4C4968]">
                Catatan Kebutuhan Pelanggan
              </label>
              <textarea
                rows={2}
                value={lead.notes}
                onChange={(e) => onUpdateDetails(lead.id, { notes: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 px-3 py-2 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            {isSuperAdmin && (
              <div className="flex items-center justify-end pt-1">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EF4444] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus Master Prospek (Super Admin)
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[#EF4444]">
                      Yakin hapus prospek ini?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteLead(lead.id);
                        onClose();
                      }}
                      className="rounded-lg bg-[#EF4444] px-3 py-1 text-xs font-semibold text-white"
                    >
                      Ya, Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg border border-[#1E1B4B]/20 px-3 py-1 text-xs font-semibold text-[#4C4968]"
                    >
                      Batal
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Add Follow-up Activity Form */}
          <form
            onSubmit={handleSubmitActivity}
            className="rounded-2xl border border-[#7C3AED]/30 bg-[#F5F3FF] p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
              <MessageSquarePlus className="h-4 w-4 text-[#7C3AED]" />
              Catat Log Follow-Up Baru
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
              <input
                type="text"
                value={actOutcome}
                onChange={(e) => setActOutcome(e.target.value)}
                placeholder="Hasil singkat (opsional)"
                className="sm:col-span-2 rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-xs text-[#1E1B4B]"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                required
                value={actSummary}
                onChange={(e) => setActSummary(e.target.value)}
                placeholder="Tulis ringkasan telepon, WhatsApp, atau hasil meeting..."
                className="flex-1 rounded-xl border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] whitespace-nowrap shrink-0"
              >
                Simpan Aktivitas
              </button>
            </div>
          </form>

          {/* Chronological Activity History */}
          <div>
            <h3 className="text-sm font-bold text-[#1E1B4B]">
              Riwayat Interaksi ({leadActivities.length})
            </h3>
            {leadActivities.length === 0 ? (
              <div className="mt-2 rounded-xl border border-dashed border-[#1E1B4B]/20 bg-white p-6 text-center text-xs text-[#4C4968]">
                <Building2 className="mx-auto h-6 w-6 text-[#C4B5FD]" />
                <p className="mt-2">Belum ada log aktivitas untuk pelanggan ini.</p>
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {leadActivities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[#1E1B4B]/15 bg-white p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C4968]">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#7C3AED]">{act.type}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#1E1B4B]">
                          {act.createdByName}
                        </span>
                      </div>
                      <span className="tabular-nums">{act.date}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#1E1B4B] leading-relaxed">
                      {act.summary}
                    </p>
                    {act.outcome && (
                      <p className="mt-1 text-xs font-medium text-[#10B981]">
                        Hasil: {act.outcome}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
