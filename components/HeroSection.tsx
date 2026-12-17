'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Check,
  Loader2,
  Send,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import {
  ACTIVITY_TYPES,
  LEAD_SOURCES,
  LEAD_STAGES,
  formatRupiah,
  parsePromptOffline,
} from '@/lib/crm-helpers';
import {
  AIParsedDraft,
  ActivityType,
  CRMUser,
  Lead,
  LeadSource,
  LeadStage,
  WorkspaceTab,
} from '@/lib/crm-types';
import {
  PixelCloud,
  PixelEnvelopeSpark,
  PixelIconFeature,
  PixelMascotRobot,
  SteppedPixelDivider,
} from './PixelArtAssets';

interface HeroSectionProps {
  isOnline: boolean;
  leads: Lead[];
  currentUser: CRMUser;
  onConfirmLead: (draft: AIParsedDraft) => void;
  onConfirmActivity: (leadId: string, draft: AIParsedDraft) => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

const EXAMPLE_PROMPTS = [
  'Tambah lead PT Sinar Abadi nilai 45jt sumber Instagram',
  'Follow-up WhatsApp PT Cakrawala Properti bahas jadwal tanda tangan kontrak',
  'Prospek baru CV Mitra Jaya Surabaya nilai 80jt sumber Referral tahap Proposal',
];

export default function HeroSection({
  isOnline,
  leads,
  currentUser,
  onConfirmLead,
  onConfirmActivity,
  onNavigateTab,
}: HeroSectionProps) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [draft, setDraft] = useState<AIParsedDraft | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string>(leads[0]?.id || '');
  const [savedNotice, setSavedNotice] = useState('');

  const handleAnalyzePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = prompt.trim();
    if (!cleaned) return;

    setLoading(true);
    setErrorMsg('');
    setSavedNotice('');

    try {
      if (!isOnline) {
        const localDraft = parsePromptOffline(cleaned);
        setDraft(localDraft);
        const matched = leads.find((l) =>
          l.companyName.toLowerCase().includes(localDraft.companyName.toLowerCase())
        );
        setSelectedLeadId(matched?.id || leads[0]?.id || '');
        setLoading(false);
        return;
      }

      const res = await fetch('/api/ai/parse-crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: cleaned }),
      });

      if (!res.ok) {
        const localFallback = parsePromptOffline(cleaned);
        localFallback.confidenceNote =
          'Diproses dengan parser cerdas lokal (layanan AI server sedang tidak aktif).';
        setDraft(localFallback);
        const matched = leads.find((l) =>
          l.companyName.toLowerCase().includes(localFallback.companyName.toLowerCase())
        );
        setSelectedLeadId(matched?.id || leads[0]?.id || '');
        return;
      }

      const data = await res.json();
      if (data?.draft) {
        const aiDraft = data.draft as AIParsedDraft;
        setDraft(aiDraft);
        const matched = leads.find((l) =>
          l.companyName.toLowerCase().includes(aiDraft.companyName.toLowerCase())
        );
        setSelectedLeadId(matched?.id || leads[0]?.id || '');
      } else {
        setErrorMsg('Format draf AI tidak valid.');
      }
    } catch {
      const localFallback = parsePromptOffline(cleaned);
      setDraft(localFallback);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!draft) return;
    if (draft.intent === 'new_lead') {
      onConfirmLead(draft);
      setSavedNotice(
        `Lead "${draft.companyName}" (${formatRupiah(draft.value)}) berhasil masuk ke Pipeline.`
      );
    } else {
      const targetId = selectedLeadId || leads[0]?.id;
      if (targetId) {
        onConfirmActivity(targetId, draft);
        const targetName =
          leads.find((l) => l.id === targetId)?.companyName || draft.companyName;
        setSavedNotice(
          `Aktivitas ${draft.activityType} untuk "${targetName}" berhasil dicatat.`
        );
      }
    }
    setDraft(null);
    setPrompt('');
  };

  return (
    <section className="w-full overflow-hidden">
      {/* Upper Micro-Grid Hero */}
      <div className="bg-hero-grid relative pt-10 pb-6 md:pt-14 md:pb-8">
        {/* Decorative Pixel Clouds */}
        <div className="pointer-events-none mx-auto max-w-6xl relative px-4 sm:px-6">
          <div className="hidden md:block absolute -top-2 left-8">
            <PixelCloud className="w-24 h-12" />
          </div>
          <div className="hidden md:block absolute top-4 right-10">
            <PixelCloud className="w-28 h-14" />
          </div>

          {/* Mascots flanking Hero Title */}
          <div className="mx-auto max-w-4xl text-center relative">
            <div className="flex items-center justify-center gap-6 mb-4">
              <div className="hidden sm:block">
                <PixelEnvelopeSpark className="w-14 h-14" />
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#1E1B4B]/20 bg-[#F5F3FF] px-3.5 py-1.5 text-xs font-semibold text-[#1E1B4B]">
                <Bot className="h-4 w-4 text-[#7C3AED]" />
                <span>ERP CRM Berbasis PWA</span>
                <span aria-hidden="true">·</span>
                <span>PIC Aktif: {currentUser.name}</span>
              </div>
              <div className="hidden sm:block">
                <PixelMascotRobot className="w-16 h-16" />
              </div>
            </div>

            {/* 2-line Pixel Headline */}
            <h1
              className="font-pixel text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#1E1B4B] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              Relasi kuat.
              <br />
              Closing melesat.
            </h1>

            {/* Concise 2-line Subtitle */}
            <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-[#4C4968] leading-relaxed">
              Kelola prospek, pantau funnel penjualan, dan catat follow-up pelanggan secara offline-first dengan ekspor PDF & Excel berkop perusahaan otomatis.
            </p>

            {/* Interactive AI CRM Prompt Bar */}
            <form
              onSubmit={handleAnalyzePrompt}
              className="mx-auto mt-7 max-w-3xl rounded-2xl bg-white p-2.5 shadow-sm transition focus-within:shadow-md"
              style={{ border: '1.5px solid #7C3AED' }}
            >
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="flex flex-1 items-center gap-2.5 px-2">
                  <Sparkles className="h-5 w-5 shrink-0 text-[#7C3AED]" />
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ketik aktivitas CRM, misal: Tambah lead PT Sinar Abadi nilai 45jt sumber Instagram..."
                    className="w-full bg-transparent py-2 text-sm sm:text-[15px] text-[#1E1B4B] placeholder:text-[#4C4968]/70 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6D28D9] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Buat Draf CRM
                    </>
                  )}
                </button>
              </div>
              {!isOnline && (
                <div className="mt-1.5 flex items-center gap-1.5 px-2 text-xs text-[#F59E0B]">
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>Mode Offline aktif — AI Prompt Bar tetap berjalan memakai parser lokal.</span>
                </div>
              )}
            </form>

            {/* Quick Example Chips */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="font-medium text-[#4C4968]">Contoh cepat:</span>
              {EXAMPLE_PROMPTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPrompt(sample)}
                  className="rounded-lg border border-[#1E1B4B]/15 bg-white/80 px-2.5 py-1 text-left text-[#1E1B4B] transition hover:border-[#7C3AED] hover:bg-[#F5F3FF]"
                >
                  {sample}
                </button>
              ))}
            </div>

            {errorMsg && (
              <div className="mx-auto mt-4 max-w-2xl rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-2.5 text-sm text-[#EF4444]">
                {errorMsg}
              </div>
            )}

            {savedNotice && (
              <div className="mx-auto mt-4 max-w-2xl flex items-center justify-between gap-3 rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 px-4 py-2.5 text-sm font-medium text-[#1E1B4B]">
                <span className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#10B981]" />
                  {savedNotice}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateTab('pipeline')}
                  className="text-xs font-bold text-[#7C3AED] hover:underline whitespace-nowrap"
                >
                  Lihat di Pipeline
                </button>
              </div>
            )}

            {/* AI Draft Confirmation Card */}
            {draft && (
              <div className="mx-auto mt-6 max-w-3xl rounded-2xl border-2 border-[#1E1B4B] bg-white p-5 text-left pixel-shadow-violet">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E1B4B]/10 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-pixel text-lg font-bold text-[#7C3AED]">
                        Draf Kartu {draft.intent === 'new_lead' ? 'Lead Baru' : 'Aktivitas Follow-Up'}
                      </span>
                      <span className="text-xs text-[#4C4968]">· {draft.confidenceNote}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          intent: draft.intent === 'new_lead' ? 'new_activity' : 'new_lead',
                        })
                      }
                      className="rounded-lg border border-[#7C3AED]/40 bg-[#F5F3FF] px-3 py-1 text-xs font-semibold text-[#7C3AED] hover:bg-[#EDE9FE]"
                    >
                      Ubah ke {draft.intent === 'new_lead' ? 'Log Aktivitas' : 'Lead Baru'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft(null)}
                      className="rounded-lg p-1 text-[#4C4968] hover:bg-[#F5F3FF]"
                      aria-label="Tutup draf"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {draft.intent === 'new_lead' ? (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="font-semibold text-[#4C4968]">Nama Perusahaan</label>
                      <input
                        type="text"
                        value={draft.companyName}
                        onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#1E1B4B]/20 px-3 py-2 text-sm text-[#1E1B4B]"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#4C4968]">Kontak PIC Klien</label>
                      <input
                        type="text"
                        value={draft.contactName}
                        onChange={(e) => setDraft({ ...draft, contactName: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#1E1B4B]/20 px-3 py-2 text-sm text-[#1E1B4B]"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#4C4968]">Estimasi Nilai (Rp)</label>
                      <input
                        type="number"
                        value={draft.value}
                        onChange={(e) =>
                          setDraft({ ...draft, value: Number(e.target.value) || 0 })
                        }
                        className="mt-1 w-full rounded-lg border border-[#1E1B4B]/20 px-3 py-2 text-sm text-[#1E1B4B] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#4C4968]">Sumber Lead</label>
                      <select
                        value={draft.source}
                        onChange={(e) =>
                          setDraft({ ...draft, source: e.target.value as LeadSource })
                        }
                        className="mt-1 w-full rounded-lg border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                      >
                        {LEAD_SOURCES.map((src) => (
                          <option key={src} value={src}>
                            {src}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-[#4C4968]">Tahap Pipeline</label>
                      <select
                        value={draft.stage}
                        onChange={(e) =>
                          setDraft({ ...draft, stage: e.target.value as LeadStage })
                        }
                        className="mt-1 w-full rounded-lg border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                      >
                        {LEAD_STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-[#4C4968]">Follow-Up Berikutnya</label>
                      <input
                        type="date"
                        value={draft.nextFollowUp}
                        onChange={(e) => setDraft({ ...draft, nextFollowUp: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#1E1B4B]/20 px-3 py-2 text-sm text-[#1E1B4B] tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="font-semibold text-[#4C4968]">Catatan Kebutuhan</label>
                      <input
                        type="text"
                        value={draft.summary}
                        onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#1E1B4B]/20 px-3 py-2 text-sm text-[#1E1B4B]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="font-semibold text-[#4C4968]">Pilih Pelanggan / Lead</label>
                      <select
                        value={selectedLeadId}
                        onChange={(e) => setSelectedLeadId(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                      >
                        {leads.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.companyName} ({l.stage})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-[#4C4968]">Jenis Aktivitas</label>
                      <select
                        value={draft.activityType}
                        onChange={(e) =>
                          setDraft({ ...draft, activityType: e.target.value as ActivityType })
                        }
                        className="mt-1 w-full rounded-lg border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B]"
                      >
                        {ACTIVITY_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="font-semibold text-[#4C4968]">Ringkasan Aktivitas</label>
                      <input
                        type="text"
                        value={draft.summary}
                        onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-[#1E1B4B]/20 px-3 py-2 text-sm text-[#1E1B4B]"
                      />
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#1E1B4B]/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setDraft(null)}
                    className="rounded-xl border border-[#1E1B4B]/20 px-4 py-2 text-xs font-semibold text-[#4C4968] hover:bg-[#F5F3FF]"
                  >
                    Batalkan
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                  >
                    <Check className="h-4 w-4" />
                    {draft.intent === 'new_lead'
                      ? 'Konfirmasi Masuk ke Pipeline'
                      : 'Simpan Log Aktivitas'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stepped Pixel Divider */}
      <SteppedPixelDivider />

      {/* Royal Violet Feature Block with 3-Column Feature Cards (#F5F3FF) */}
      <div className="bg-[#7C3AED] pb-12 pt-4 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1 */}
            <div className="rounded-2xl border-2 border-[#1E1B4B] bg-[#F5F3FF] p-5 text-[#1E1B4B] pixel-shadow-indigo">
              <div className="flex items-start gap-4">
                <PixelIconFeature variant="pipeline" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-pixel text-xl font-bold text-[#1E1B4B]">
                    Sales Pipeline & 360°
                  </h3>
                  <p className="mt-1 text-sm text-[#4C4968] leading-relaxed">
                    Kelola tahapan deal Kanban/Tabel, probabilitas closing, dan log follow-up telepon hingga meeting.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('pipeline')}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED] hover:underline"
                  >
                    Buka Pipeline
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="rounded-2xl border-2 border-[#1E1B4B] bg-[#F5F3FF] p-5 text-[#1E1B4B] pixel-shadow-indigo">
              <div className="flex items-start gap-4">
                <PixelIconFeature variant="analytics" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-pixel text-xl font-bold text-[#1E1B4B]">
                    Analitik Konversi
                  </h3>
                  <p className="mt-1 text-sm text-[#4C4968] leading-relaxed">
                    6 KPI inti, sales funnel per tahap, tren bulanan, performa tim sales, dan analisis alasan deal gagal.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('analitik')}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED] hover:underline"
                  >
                    Lihat Dashboard
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="rounded-2xl border-2 border-[#1E1B4B] bg-[#F5F3FF] p-5 text-[#1E1B4B] pixel-shadow-indigo">
              <div className="flex items-start gap-4">
                <PixelIconFeature variant="kop" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-pixel text-xl font-bold text-[#1E1B4B]">
                    Kop Surat & Export
                  </h3>
                  <p className="mt-1 text-sm text-[#4C4968] leading-relaxed">
                    Atur logo perusahaan, NPWP, dan tanda tangan resmi untuk ekspor laporan PDF & Excel (.xlsx).
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('kop')}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED] hover:underline"
                  >
                    Atur Kop & Logo
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
