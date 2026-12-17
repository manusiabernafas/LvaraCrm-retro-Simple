'use client';

import React, { useRef, useState } from 'react';
import {
  Check,
  FileSpreadsheet,
  FileText,
  ImagePlus,
  Lock,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { CRMUser, KopSuratConfig } from '@/lib/crm-types';

interface KopLaporanViewProps {
  kop: KopSuratConfig;
  currentUser: CRMUser;
  onSaveKop: (next: KopSuratConfig) => void;
  onRequestSwitchSuperAdmin: () => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}

export default function KopLaporanView({
  kop,
  currentUser,
  onSaveKop,
  onRequestSwitchSuperAdmin,
  onExportExcel,
  onExportPDF,
}: KopLaporanViewProps) {
  const isSuperAdmin = currentUser.role === 'super_admin';
  const [form, setForm] = useState<KopSuratConfig>(kop);
  const [savedToast, setSavedToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isSuperAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (result) {
        const updated = { ...form, logoBase64: result };
        setForm(updated);
        onSaveKop(updated);
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 2500);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    if (!isSuperAdmin) return;
    const updated = { ...form, logoBase64: null };
    setForm(updated);
    onSaveKop(updated);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    onSaveKop(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const formattedToday = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-[#1E1B4B]">
            Custom Kop & Logo Laporan
          </h2>
          <p className="text-xs text-[#4C4968]">
            Atur identitas kop surat resmi, logo perusahaan, NPWP, dan tanda tangan bawah untuk ekspor PDF & Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-2 rounded-xl border border-[#1E1B4B]/20 bg-[#F5F3FF] px-3.5 py-2 text-xs font-bold text-[#1E1B4B] hover:border-[#7C3AED] whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#10B981]" />
            Test Export Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={onExportPDF}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9] whitespace-nowrap shrink-0"
          >
            <FileText className="h-4 w-4" />
            Test Export PDF (.pdf)
          </button>
        </div>
      </div>

      {!isSuperAdmin && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4 text-xs text-[#1E1B4B]">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-[#F59E0B] shrink-0" />
            <span>
              <strong>Mode Pratinjau (Read-Only):</strong> Hanya <strong>Super Admin</strong> yang dapat mengubah Kop & Logo Laporan. Ekspor PDF/Excel Anda tetap memakai konfigurasi aktif di bawah ini.
            </span>
          </div>
          <button
            type="button"
            onClick={onRequestSwitchSuperAdmin}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E1B4B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7C3AED] whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Masuk sebagai Super Admin
          </button>
        </div>
      )}

      {/* Split Editor & Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form (5 cols) */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-[#1E1B4B]/15 bg-white p-5 space-y-4 text-xs"
        >
          <div className="border-b border-[#1E1B4B]/10 pb-3">
            <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
              Konfigurasi Kop Surat
            </h3>
            <p className="text-[#4C4968]">Perubahan terlihat langsung di pratinjau kanan.</p>
          </div>

          {/* Logo Upload */}
          <div>
            <label className="block font-semibold text-[#1E1B4B]">
              Logo Perusahaan (PNG/JPG)
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                disabled={!isSuperAdmin}
                onChange={handleLogoUpload}
                className="hidden"
                id="kop-logo-upload"
              />
              <label
                htmlFor="kop-logo-upload"
                className={`inline-flex items-center gap-2 rounded-xl border border-[#7C3AED]/40 bg-[#F5F3FF] px-3.5 py-2 font-semibold text-[#7C3AED] ${
                  isSuperAdmin ? 'cursor-pointer hover:bg-[#EDE9FE]' : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <ImagePlus className="h-4 w-4" />
                {form.logoBase64 ? 'Ganti Logo' : 'Unggah Logo'}
              </label>

              {form.logoBase64 && isSuperAdmin && (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/30 px-3 py-2 font-semibold text-[#EF4444] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus Logo
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#1E1B4B]">
              Nama Perusahaan / Brand
            </label>
            <input
              type="text"
              disabled={!isSuperAdmin}
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] disabled:opacity-70"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#1E1B4B]">
              Subjudul / Tagline
            </label>
            <input
              type="text"
              disabled={!isSuperAdmin}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] disabled:opacity-70"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#1E1B4B]">Alamat Lengkap</label>
            <textarea
              rows={2}
              disabled={!isSuperAdmin}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] disabled:opacity-70"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#1E1B4B]">
                Telepon / WhatsApp
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] disabled:opacity-70"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#1E1B4B]">Email Resmi</label>
              <input
                type="email"
                disabled={!isSuperAdmin}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] disabled:opacity-70"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#1E1B4B]">Website</label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] disabled:opacity-70"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#1E1B4B]">
                NPWP (Opsional)
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.npwp}
                onChange={(e) => setForm({ ...form, npwp: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] tabular-nums disabled:opacity-70"
              />
            </div>
          </div>

          <div className="border-t border-[#1E1B4B]/10 pt-3">
            <h4 className="font-bold text-[#1E1B4B] mb-2">
              Tanda Tangan Bawah Laporan PDF
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block font-semibold text-[#4C4968]">Kota Terbit</label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.signCity}
                  onChange={(e) => setForm({ ...form, signCity: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-2.5 py-2 text-xs text-[#1E1B4B] disabled:opacity-70"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#4C4968]">Jabatan</label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.signTitle}
                  onChange={(e) => setForm({ ...form, signTitle: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-2.5 py-2 text-xs text-[#1E1B4B] disabled:opacity-70"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-semibold text-[#4C4968]">
                  Nama Penanggung Jawab
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.signName}
                  onChange={(e) => setForm({ ...form, signName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] disabled:opacity-70"
                />
              </div>
            </div>
          </div>

          {isSuperAdmin && (
            <div className="flex items-center justify-between pt-2">
              {savedToast ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981]">
                  <Check className="h-4 w-4" />
                  Kop laporan tersimpan!
                </span>
              ) : (
                <span className="text-[#4C4968]">Tersimpan otomatis di penyimpanan lokal.</span>
              )}
              <button
                type="submit"
                className="rounded-xl bg-[#7C3AED] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#6D28D9]"
              >
                Simpan Kop & Logo
              </button>
            </div>
          )}
        </form>

        {/* Live Preview Kop Laporan (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl border border-[#1E1B4B]/15 bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#1E1B4B]/10 pb-3 mb-5">
            <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
              Live Preview Kop Laporan Resmi
            </h3>
            <span className="text-xs font-medium text-[#4C4968]">
              Simulasi Dokumen A4
            </span>
          </div>

          {/* Paper Canvas */}
          <div className="rounded-xl border border-[#1E1B4B]/20 bg-white p-6 sm:p-8 shadow-xs">
            {/* Kop Header */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              {/* Logo Box */}
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#1E1B4B]/20 bg-[#F5F3FF]">
                {form.logoBase64 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={form.logoBase64}
                    alt="Logo Perusahaan"
                    className="h-full w-full object-contain p-1.5"
                  />
                ) : (
                  <span className="font-pixel text-xl font-bold text-[#7C3AED]">
                    LVAR
                  </span>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h4 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#1E1B4B]">
                  {form.companyName || 'NAMA PERUSAHAAN'}
                </h4>
                <p className="text-xs font-semibold text-[#7C3AED]">
                  {form.tagline || 'Tagline Perusahaan'}
                </p>
                <p className="mt-1.5 text-xs text-[#4C4968] leading-relaxed">
                  {form.address}
                </p>
                <p className="mt-0.5 text-[11px] text-[#4C4968]">
                  Telp: {form.phone} · Email: {form.email}
                  {form.website ? ` · Web: ${form.website}` : ''}
                </p>
                {form.npwp && (
                  <p className="mt-0.5 text-[11px] font-semibold text-[#1E1B4B] tabular-nums">
                    NPWP: {form.npwp}
                  </p>
                )}
              </div>
            </div>

            {/* Double Divider Line (#1E1B4B & #7C3AED) */}
            <div className="mt-4 space-y-1">
              <div className="h-[3px] w-full bg-[#1E1B4B]" />
              <div className="h-[1.5px] w-full bg-[#7C3AED]" />
            </div>

            {/* Simulated Report Body */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#1E1B4B]">
                    LAPORAN PIPELINE & ANALITIK CRM
                  </div>
                  <div className="text-[11px] text-[#4C4968]">
                    Dicetak oleh: {currentUser.name} ({currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
                  </div>
                </div>
                <div className="text-[11px] text-[#4C4968] tabular-nums">
                  Tanggal Cetak: {formattedToday}
                </div>
              </div>

              {/* Sample Table Header */}
              <div className="mt-4 overflow-hidden rounded-lg border border-[#1E1B4B]/15">
                <div className="grid grid-cols-4 bg-[#7C3AED] px-3 py-2 text-[11px] font-bold text-white">
                  <span>Perusahaan</span>
                  <span>Tahap</span>
                  <span>PIC</span>
                  <span className="text-right">Nilai Deal</span>
                </div>
                <div className="divide-y divide-[#1E1B4B]/10 text-[11px] text-[#4C4968]">
                  <div className="grid grid-cols-4 px-3 py-2">
                    <span className="font-semibold text-[#1E1B4B]">PT Nusantara Logistik</span>
                    <span>Won</span>
                    <span>Bima Wijaya</span>
                    <span className="text-right tabular-nums">Rp 185.000.000</span>
                  </div>
                  <div className="grid grid-cols-4 px-3 py-2 bg-[#FAF9FF]">
                    <span className="font-semibold text-[#1E1B4B]">PT Cakrawala Properti</span>
                    <span>Negosiasi</span>
                    <span>Bima Wijaya</span>
                    <span className="text-right tabular-nums">Rp 165.000.000</span>
                  </div>
                </div>
              </div>

              {/* Bottom Signature Block */}
              <div className="mt-8 flex justify-end">
                <div className="w-60 text-center text-xs text-[#1E1B4B]">
                  <div>
                    {form.signCity || 'Jakarta'}, {formattedToday}
                  </div>
                  <div className="font-semibold text-[#4C4968]">
                    {form.signTitle || 'Head of CRM & Sales'}
                  </div>
                  <div className="my-8 border-b border-dashed border-[#1E1B4B]/30" />
                  <div className="font-bold underline underline-offset-4">
                    {form.signName || 'Nama Penanggung Jawab'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
