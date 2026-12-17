import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { computeCRMAnalytics } from './crm-analytics';
import { formatRupiah, formatRupiahCompact, getTodayISO } from './crm-helpers';
import {
  AuditLogEntry,
  CRMActivity,
  CRMUser,
  KopSuratConfig,
  Lead,
  TargetConfig,
} from './crm-types';

function getIndonesianDateLong(): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

function buildKopHeaderRows(
  kop: KopSuratConfig,
  currentUser: CRMUser,
  sheetTitle: string
): (string | number)[][] {
  const roleLabel =
    currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';
  return [
    [kop.companyName || 'PT LVAR TEKNOLOGI NUSANTARA'],
    [kop.tagline || 'Laporan ERP CRM'],
    [`Alamat: ${kop.address}`],
    [
      `Kontak: ${kop.phone} | Email: ${kop.email} | Website: ${kop.website || '-'}`,
    ],
    [
      `NPWP: ${kop.npwp || '-'} | Tanggal Cetak: ${getIndonesianDateLong()} | Dicetak oleh: ${currentUser.name} (${roleLabel})`,
    ],
    [sheetTitle],
    [],
  ];
}

export function exportCRMToExcel(params: {
  leads: Lead[];
  activities: CRMActivity[];
  users: CRMUser[];
  targets: TargetConfig;
  kop: KopSuratConfig;
  auditLog: AuditLogEntry[];
  currentUser: CRMUser;
}): void {
  const { leads, activities, users, targets, kop, auditLog, currentUser } = params;
  const analytics = computeCRMAnalytics(leads, activities, users, targets);
  const wb = XLSX.utils.book_new();

  // Sheet 1: Data_Leads_Pipeline
  const leadsHeader = buildKopHeaderRows(
    kop,
    currentUser,
    'LAPORAN DATA LEADS & SALES PIPELINE'
  );
  const leadsCols = [
    'ID',
    'Perusahaan',
    'Kontak PIC',
    'Telepon',
    'Email',
    'Kota',
    'Industri',
    'Sumber',
    'Tahap',
    'Nilai Deal (Rp)',
    'Probabilitas (%)',
    'PIC Sales',
    'Follow-Up Berikutnya',
    'Tanggal Masuk',
    'Alasan Lost',
  ];
  const leadsRows = leads.map((l) => [
    l.id,
    l.companyName,
    l.contactName,
    l.phone,
    l.email,
    l.city,
    l.industry,
    l.source,
    l.stage,
    l.value,
    l.probability,
    l.picName,
    l.nextFollowUp,
    l.createdAt,
    l.lostReason || '-',
  ]);
  const wsLeads = XLSX.utils.aoa_to_sheet([...leadsHeader, leadsCols, ...leadsRows]);
  wsLeads['!cols'] = [
    { wch: 10 },
    { wch: 28 },
    { wch: 20 },
    { wch: 16 },
    { wch: 26 },
    { wch: 14 },
    { wch: 20 },
    { wch: 14 },
    { wch: 14 },
    { wch: 18 },
    { wch: 14 },
    { wch: 18 },
    { wch: 16 },
    { wch: 14 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsLeads, 'Data_Leads_Pipeline');

  // Sheet 2: Log_Aktivitas_CRM
  const actHeader = buildKopHeaderRows(
    kop,
    currentUser,
    'LAPORAN LOG AKTIVITAS FOLLOW-UP CRM'
  );
  const actCols = [
    'ID',
    'Tanggal & Waktu',
    'Perusahaan',
    'Tipe Aktivitas',
    'Ringkasan Interaksi',
    'Hasil / Tindak Lanjut',
    'Dicatat Oleh',
  ];
  const actRows = activities.map((a) => [
    a.id,
    a.date,
    a.companyName,
    a.type,
    a.summary,
    a.outcome,
    a.createdByName,
  ]);
  const wsAct = XLSX.utils.aoa_to_sheet([...actHeader, actCols, ...actRows]);
  wsAct['!cols'] = [
    { wch: 12 },
    { wch: 18 },
    { wch: 28 },
    { wch: 14 },
    { wch: 44 },
    { wch: 30 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsAct, 'Log_Aktivitas_CRM');

  // Sheet 3: Analitik_Konversi
  const anaHeader = buildKopHeaderRows(
    kop,
    currentUser,
    'RINGKASAN ANALITIK KONVERSI & PERFORMA KANAL'
  );
  const kpiRows: (string | number)[][] = [
    ['Metrik KPI Utama', 'Nilai'],
    ['Total Leads Aktif', analytics.activeLeadsCount],
    ['Nilai Pipeline Aktif (Rp)', analytics.pipelineValue],
    ['Nilai Pipeline Tertimbang (Rp)', analytics.weightedPipelineValue],
    ['Conversion / Win Rate (%)', `${analytics.winRate}%`],
    ['Total Nilai Deal Won (Rp)', analytics.wonValue],
    ['Rata-rata Nilai Deal Won (Rp)', analytics.avgDealSize],
    ['Rata-rata Waktu Closing (Hari)', analytics.avgSalesCycleDays],
    ['Total Follow-Up Bulan Ini', analytics.followUpsThisMonth],
    [],
    ['Sales Funnel per Tahap', 'Jumlah Deal', 'Nilai Deal (Rp)', 'Persentase (%)'],
    ...analytics.funnel.map((f) => [f.stage, f.count, f.value, `${f.conversionPct}%`]),
    [],
    ['Sumber Lead', 'Jumlah Lead', 'Total Nilai (Rp)', 'Win Rate (%)'],
    ...analytics.sourceBreakdown.map((s) => [
      s.source,
      s.count,
      s.value,
      `${s.winRate}%`,
    ]),
  ];
  const wsAna = XLSX.utils.aoa_to_sheet([...anaHeader, ...kpiRows]);
  wsAna['!cols'] = [{ wch: 32 }, { wch: 18 }, { wch: 22 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, wsAna, 'Analitik_Konversi');

  // Sheet 4: Audit_Log (Khusus Super Admin)
  if (currentUser.role === 'super_admin') {
    const audHeader = buildKopHeaderRows(
      kop,
      currentUser,
      'AUDIT LOG AKTIVITAS SISTEM (KHUSUS SUPER ADMIN)'
    );
    const audCols = ['ID', 'Waktu', 'Aktor', 'Email', 'Role', 'Aksi', 'Detail'];
    const audRows = auditLog.map((e) => [
      e.id,
      e.timestamp,
      e.actorName,
      e.actorEmail,
      e.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN',
      e.action,
      e.detail,
    ]);
    const wsAud = XLSX.utils.aoa_to_sheet([...audHeader, audCols, ...audRows]);
    wsAud['!cols'] = [
      { wch: 14 },
      { wch: 18 },
      { wch: 18 },
      { wch: 24 },
      { wch: 14 },
      { wch: 18 },
      { wch: 48 },
    ];
    XLSX.utils.book_append_sheet(wb, wsAud, 'Audit_Log');
  }

  XLSX.writeFile(wb, `lvarcrm-laporan-${getTodayISO()}.xlsx`);
}

function detectImageFormat(dataUrl: string): 'PNG' | 'JPEG' | 'WEBP' {
  if (dataUrl.includes('image/jpeg') || dataUrl.includes('image/jpg')) return 'JPEG';
  if (dataUrl.includes('image/webp')) return 'WEBP';
  return 'PNG';
}

export function exportCRMToPDF(params: {
  leads: Lead[];
  activities: CRMActivity[];
  users: CRMUser[];
  targets: TargetConfig;
  kop: KopSuratConfig;
  currentUser: CRMUser;
}): void {
  const { leads, activities, users, targets, kop, currentUser } = params;
  const analytics = computeCRMAnalytics(leads, activities, users, targets);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const printDateLong = getIndonesianDateLong();
  const roleLabel =
    currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';

  // Custom Kop & Logo
  let textStartX = margin;
  if (kop.logoBase64) {
    try {
      const fmt = detectImageFormat(kop.logoBase64);
      doc.addImage(kop.logoBase64, fmt, margin, 12, 20, 20);
      textStartX = margin + 24;
    } catch {
      textStartX = margin;
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(30, 27, 75); // #1E1B4B
  doc.text(kop.companyName || 'PT LVAR TEKNOLOGI NUSANTARA', textStartX, 16);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(124, 58, 237); // #7C3AED
  doc.text(kop.tagline || 'Divisi ERP CRM & Analitik Pelanggan', textStartX, 21);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(76, 73, 104); // #4C4968
  const addrLines = doc.splitTextToSize(
    kop.address || '',
    pageWidth - textStartX - margin
  );
  doc.text(addrLines[0] || '', textStartX, 26);

  const contactLine = `Telp: ${kop.phone} | Email: ${kop.email}${
    kop.website ? ` | ${kop.website}` : ''
  }`;
  doc.text(contactLine, textStartX, 30);

  if (kop.npwp) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 27, 75);
    doc.text(`NPWP: ${kop.npwp}`, textStartX, 34);
  }

  // Double Divider (#1E1B4B thick + #7C3AED thin)
  doc.setDrawColor(30, 27, 75);
  doc.setLineWidth(0.8);
  doc.line(margin, 37.5, pageWidth - margin, 37.5);
  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(0.35);
  doc.line(margin, 39, pageWidth - margin, 39);

  // Report Heading & Metadata
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(30, 27, 75);
  doc.text('LAPORAN EKSEKUTIF PIPELINE & ANALITIK CRM', margin, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(76, 73, 104);
  doc.text(
    `Dicetak oleh: ${currentUser.name} (${roleLabel}) · Tanggal Cetak: ${printDateLong}`,
    margin,
    51
  );

  // KPI Summary Table
  autoTable(doc, {
    startY: 55,
    margin: { left: margin, right: margin },
    head: [['Ringkasan KPI CRM', 'Nilai', 'Metrik Konversi', 'Nilai']],
    body: [
      [
        'Total Leads Aktif',
        `${analytics.activeLeadsCount} Prospek`,
        'Conversion / Win Rate',
        `${analytics.winRate}%`,
      ],
      [
        'Nilai Pipeline Aktif',
        formatRupiah(analytics.pipelineValue),
        'Rata-rata Nilai Deal',
        formatRupiah(analytics.avgDealSize),
      ],
      [
        'Total Deal Won',
        formatRupiah(analytics.wonValue),
        'Rata-rata Waktu Closing',
        `${analytics.avgSalesCycleDays} Hari (${analytics.followUpsThisMonth} Follow-Up)`,
      ],
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [124, 58, 237],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 27, 75],
    },
    alternateRowStyles: {
      fillColor: [245, 243, 255],
    },
  });

  const afterKpiY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY || 88;

  // Sales Pipeline Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 27, 75);
  doc.text('Daftar Prospek & Sales Pipeline', margin, afterKpiY + 8);

  autoTable(doc, {
    startY: afterKpiY + 11,
    margin: { left: margin, right: margin },
    head: [
      ['Perusahaan', 'Kontak', 'Sumber', 'Tahap', 'Nilai Deal', 'Prob.', 'PIC'],
    ],
    body: leads.map((l) => [
      l.companyName,
      l.contactName,
      l.source,
      l.stage,
      formatRupiahCompact(l.value),
      `${l.probability}%`,
      l.picName,
    ]),
    theme: 'striped',
    headStyles: {
      fillColor: [124, 58, 237],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 7.6,
      textColor: [30, 27, 75],
    },
    alternateRowStyles: {
      fillColor: [250, 249, 255],
    },
  });

  const afterPipelineY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY || 140;

  // Analitik Sumber Lead Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 27, 75);
  doc.text('Analitik Sumber Lead & Funnel Tahap', margin, afterPipelineY + 8);

  autoTable(doc, {
    startY: afterPipelineY + 11,
    margin: { left: margin, right: margin },
    head: [['Sumber Lead', 'Jumlah', 'Total Nilai', 'Win Rate', 'Porsi']],
    body: analytics.sourceBreakdown.map((s) => [
      s.source,
      `${s.count} Lead`,
      formatRupiahCompact(s.value),
      `${s.winRate}%`,
      `${s.sharePct}%`,
    ]),
    theme: 'grid',
    headStyles: {
      fillColor: [124, 58, 237],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 7.8,
      textColor: [30, 27, 75],
    },
  });

  let finalY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY || 200;

  // Ensure enough space for Signature Block
  if (finalY + 46 > pageHeight - 12) {
    doc.addPage();
    finalY = 20;
  }

  const signX = pageWidth - margin - 62;
  const signTopY = finalY + 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 27, 75);
  doc.text(`${kop.signCity || 'Jakarta'}, ${printDateLong}`, signX, signTopY);
  doc.setTextColor(76, 73, 104);
  doc.text(kop.signTitle || 'Head of CRM & Sales', signX, signTopY + 5);

  doc.setDrawColor(196, 181, 253);
  doc.line(signX, signTopY + 23, signX + 56, signTopY + 23);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 27, 75);
  doc.text(kop.signName || 'Penanggung Jawab CRM', signX, signTopY + 28);

  // Printer footer note on bottom left
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(76, 73, 104);
  doc.text(
    `Dokumen ERP CRM LvarCrm · Pencetak: ${currentUser.name} (${roleLabel})`,
    margin,
    signTopY + 28
  );

  doc.save(`lvarcrm-laporan-${getTodayISO()}.pdf`);
}
