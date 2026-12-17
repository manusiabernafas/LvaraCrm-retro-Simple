import {
  AIParsedDraft,
  ActivityType,
  LeadSource,
  LeadStage,
} from './crm-types';

export const LEAD_STAGES: LeadStage[] = [
  'Lead Baru',
  'Dihubungi',
  'Proposal',
  'Negosiasi',
  'Won',
  'Lost',
];

export const ACTIVE_FUNNEL_STAGES: LeadStage[] = [
  'Lead Baru',
  'Dihubungi',
  'Proposal',
  'Negosiasi',
  'Won',
];

export const LEAD_SOURCES: LeadSource[] = [
  'Instagram',
  'Website',
  'Referral',
  'WhatsApp',
  'Event/Pameran',
];

export const ACTIVITY_TYPES: ActivityType[] = [
  'Telepon',
  'WhatsApp',
  'Meeting',
  'Email',
  'Catatan',
];

export const LOST_REASONS = ['Harga', 'Kompetitor', 'Tidak Respon', 'Timing'] as const;

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatRupiahCompact(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '').replace('.', ',')} Jt`;
  }
  return formatRupiah(amount);
}

export function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getNowTimestamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

export function getStageStyle(stage: LeadStage): {
  color: string;
  bgTint: string;
  borderTint: string;
  defaultProb: number;
} {
  switch (stage) {
    case 'Lead Baru':
      return {
        color: '#3B82F6',
        bgTint: 'rgba(59, 130, 246, 0.10)',
        borderTint: 'rgba(59, 130, 246, 0.35)',
        defaultProb: 20,
      };
    case 'Dihubungi':
      return {
        color: '#6366F1',
        bgTint: 'rgba(99, 102, 241, 0.10)',
        borderTint: 'rgba(99, 102, 241, 0.35)',
        defaultProb: 35,
      };
    case 'Proposal':
      return {
        color: '#7C3AED',
        bgTint: 'rgba(124, 58, 237, 0.10)',
        borderTint: 'rgba(124, 58, 237, 0.35)',
        defaultProb: 55,
      };
    case 'Negosiasi':
      return {
        color: '#F59E0B',
        bgTint: 'rgba(245, 158, 11, 0.12)',
        borderTint: 'rgba(245, 158, 11, 0.4)',
        defaultProb: 75,
      };
    case 'Won':
      return {
        color: '#10B981',
        bgTint: 'rgba(16, 185, 129, 0.12)',
        borderTint: 'rgba(16, 185, 129, 0.4)',
        defaultProb: 100,
      };
    case 'Lost':
      return {
        color: '#EF4444',
        bgTint: 'rgba(239, 68, 68, 0.10)',
        borderTint: 'rgba(239, 68, 68, 0.35)',
        defaultProb: 0,
      };
  }
}

export function parsePromptOffline(promptText: string): AIParsedDraft {
  const text = promptText.trim();
  const lower = text.toLowerCase();

  // Detect intent
  const isActivity =
    /(follow[\s-]?up|telepon|telpon|call|wa|whatsapp|meeting|rapat|email|catatan|kirim proposal)/i.test(
      lower
    ) && !/(tambah lead|lead baru|prospek baru|pelanggan baru)/i.test(lower);

  // Extract company name (PT ..., CV ..., Klinik ..., Toko ..., Studio ...)
  const companyMatch = text.match(
    /(?:PT|CV|UD|Klinik|Studio|Toko|Koperasi|Yayasan|Bank)\s+[A-Za-z0-9\s.&'-]{2,40}/i
  );
  let companyName = companyMatch
    ? companyMatch[0]
        .replace(/\s+(nilai|senilai|estimasi|sumber|dari|via|untuk|dengan|rp)\b.*/i, '')
        .trim()
    : '';

  if (!companyName) {
    // Try extracting after "lead" or "dengan"
    const afterLead = text.match(/(?:lead|prospek|klien|pelanggan|dengan)\s+([A-Z][A-Za-z0-9\s]{2,30})/);
    companyName = afterLead
      ? afterLead[1].replace(/\s+(nilai|senilai|sumber|dari|via|rp)\b.*/i, '').trim()
      : 'PT Prospek Baru Nusantara';
  }

  // Extract Indonesian currency (e.g., 45jt, 45 juta, 120m, 1.5M, Rp 50.000.000)
  let value = 35_000_000;
  const jutaMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:jt|juta)/i);
  const miliarMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:m|miliar|milyar)\b/i);
  const ribuMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:rb|ribu)/i);
  const rpMatch = lower.match(/(?:rp\.?|nilai|estimasi)\s*([\d.]{5,15})/i);

  if (miliarMatch) {
    value = Math.round(parseFloat(miliarMatch[1].replace(',', '.')) * 1_000_000_000);
  } else if (jutaMatch) {
    value = Math.round(parseFloat(jutaMatch[1].replace(',', '.')) * 1_000_000);
  } else if (ribuMatch) {
    value = Math.round(parseFloat(ribuMatch[1].replace(',', '.')) * 1_000);
  } else if (rpMatch) {
    const cleaned = parseInt(rpMatch[1].replace(/\./g, ''), 10);
    if (!Number.isNaN(cleaned) && cleaned > 0) value = cleaned;
  }

  // Detect source
  let source: LeadSource = 'Website';
  if (/instagram|\big\b/i.test(lower)) source = 'Instagram';
  else if (/whatsapp|\bwa\b/i.test(lower)) source = 'WhatsApp';
  else if (/referral|referensi|rekomendasi|teman/i.test(lower)) source = 'Referral';
  else if (/event|pameran|expo|seminar|webinar/i.test(lower)) source = 'Event/Pameran';
  else if (/web|website|situs|google/i.test(lower)) source = 'Website';

  // Detect stage
  let stage: LeadStage = 'Lead Baru';
  if (/won|closing|deal|lunas|sepakat/i.test(lower)) stage = 'Won';
  else if (/negosiasi|nego|harga/i.test(lower)) stage = 'Negosiasi';
  else if (/proposal|penawaran|quotation/i.test(lower)) stage = 'Proposal';
  else if (/dihubungi|kontak|demo/i.test(lower)) stage = 'Dihubungi';

  // Detect activity type
  let activityType: ActivityType = 'WhatsApp';
  if (/telepon|telpon|call|nelpon/i.test(lower)) activityType = 'Telepon';
  else if (/meeting|rapat|ketemu|zoom|presentasi/i.test(lower)) activityType = 'Meeting';
  else if (/email|surat/i.test(lower)) activityType = 'Email';
  else if (/catatan|note/i.test(lower)) activityType = 'Catatan';

  // Contact name extraction
  const contactMatch = text.match(/(?:pic|kontak|bapak|ibu|pak|bu|oleh)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
  const contactName = contactMatch ? contactMatch[1].trim() : 'Manajer Pengadaan';

  const tomorrow = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);

  return {
    intent: isActivity ? 'new_activity' : 'new_lead',
    confidenceNote: 'Diproses secara lokal (Offline-Ready Parser)',
    companyName,
    contactName,
    phone: '0812-0000-8899',
    email: `kontak@${companyName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16) || 'perusahaan'}.co.id`,
    city: 'Jakarta',
    industry: 'B2B Enterprise',
    value,
    source,
    stage,
    activityType,
    summary: text,
    nextFollowUp: tomorrow,
  };
}
