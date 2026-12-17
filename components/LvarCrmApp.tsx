'use client';

import React, { useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Menu,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '@/hooks/use-pwa';
import { exportCRMToExcel, exportCRMToPDF } from '@/lib/crm-export';
import { useCRMStore } from '@/lib/crm-store';
import { AIParsedDraft, Lead, WorkspaceTab } from '@/lib/crm-types';
import AdminGovernanceView from './AdminGovernanceView';
import AnalyticsView from './AnalyticsView';
import Customer360Drawer from './Customer360Drawer';
import CustomersView from './CustomersView';
import HeroSection from './HeroSection';
import KopLaporanView from './KopLaporanView';
import LoginModal from './LoginModal';
import PipelineView from './PipelineView';

export default function LvarCrmApp() {
  const store = useCRMStore();
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('beranda');
  const [loginOpen, setLoginOpen] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pwaGuideOpen, setPwaGuideOpen] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const selectedLead: Lead | null =
    store.leads.find((l) => l.id === selectedLeadId) || null;

  const isSuperAdmin = store.currentUser.role === 'super_admin';

  const navItems: Array<{ id: WorkspaceTab; label: string }> = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'pipeline', label: 'Pipeline' },
    { id: 'pelanggan', label: 'Pelanggan' },
    { id: 'analitik', label: 'Analitik' },
    { id: 'kop', label: 'Kop & Logo' },
    ...(isSuperAdmin ? [{ id: 'admin' as WorkspaceTab, label: 'Admin' }] : []),
  ];

  const handleConfirmAILead = (draft: AIParsedDraft) => {
    store.addLead({
      companyName: draft.companyName,
      contactName: draft.contactName,
      phone: draft.phone,
      email: draft.email,
      city: draft.city,
      industry: draft.industry,
      source: draft.source,
      stage: draft.stage,
      value: draft.value,
      picId: store.currentUser.id,
      picName: store.currentUser.name,
      nextFollowUp: draft.nextFollowUp,
      notes: draft.summary,
    });
  };

  const handleConfirmAIActivity = (leadId: string, draft: AIParsedDraft) => {
    const target = store.leads.find((l) => l.id === leadId);
    if (!target) return;
    store.addActivity({
      leadId: target.id,
      companyName: target.companyName,
      type: draft.activityType,
      summary: draft.summary,
      outcome: 'Dicatat via AI Prompt Bar',
    });
  };

  const handleExportExcel = () => {
    exportCRMToExcel({
      leads: store.leads,
      activities: store.activities,
      users: store.users,
      targets: store.targets,
      kop: store.kopLaporan,
      auditLog: store.auditLog,
      currentUser: store.currentUser,
    });
    showToast('Laporan Excel (.xlsx) berhasil diunduh.');
  };

  const handleExportPDF = () => {
    exportCRMToPDF({
      leads: store.leads,
      activities: store.activities,
      users: store.users,
      targets: store.targets,
      kop: store.kopLaporan,
      currentUser: store.currentUser,
    });
    showToast('Laporan PDF (.pdf) berkop kustom berhasil diunduh.');
  };

  const handleInstallPWA = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) showToast('LvarCrm berhasil diinstal sebagai aplikasi PWA.');
      return;
    }
    setPwaGuideOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9FF] text-[#1E1B4B]">
      {/* Top Navbar — Strict 3-zone single-row contract */}
      <header className="sticky top-0 z-40 border-b border-[#1E1B4B]/15 bg-[#FAF9FF]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 py-3">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('beranda')}
            className="font-pixel text-2xl font-bold tracking-tight text-[#1E1B4B] hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0"
          >
            LvarCrm
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#4C4968]">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-[#7C3AED] text-[#1E1B4B]'
                      : 'border-transparent hover:text-[#1E1B4B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Role Switcher & Login Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className={`hidden sm:inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                isSuperAdmin
                  ? 'bg-[#1E1B4B] text-white hover:bg-[#7C3AED]'
                  : 'bg-[#7C3AED] text-white hover:bg-[#6D28D9]'
              }`}
            >
              {isSuperAdmin ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : (
                <UserCheck className="h-3.5 w-3.5" />
              )}
              <span>{isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden rounded-lg border border-[#1E1B4B]/20 p-2 text-[#1E1B4B]"
              aria-label="Menu navigasi"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#1E1B4B]/10 bg-white px-4 py-3 space-y-2">
            <div className="flex flex-wrap gap-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    activeTab === item.id
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-[#F5F3FF] text-[#1E1B4B]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setLoginOpen(true);
              }}
              className="w-full rounded-xl bg-[#1E1B4B] py-2 text-xs font-bold text-white"
            >
              Akun: {store.currentUser.name} ({isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN'})
            </button>
          </div>
        )}
      </header>

      {/* Workspace Utility Strip (Quick Role Switcher, Online/Offline Status, PWA Install, Exports) */}
      <div className="border-b border-[#1E1B4B]/10 bg-[#F5F3FF]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2.5 text-xs">
          {/* Left: Offline-First Connectivity & Quick Role Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 font-bold ${
                isOnline ? 'text-[#10B981]' : 'text-[#F59E0B]'
              }`}
            >
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" />
              )}
              {isOnline ? 'ONLINE' : 'OFFLINE READY'}
            </span>

            <span aria-hidden="true" className="text-[#1E1B4B]/25">·</span>

            <div className="inline-flex items-center gap-1 rounded-lg border border-[#1E1B4B]/15 bg-white p-0.5">
              <button
                type="button"
                onClick={() => {
                  store.quickSwitchRole('admin');
                  if (activeTab === 'admin') setActiveTab('pipeline');
                }}
                className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition whitespace-nowrap ${
                  !isSuperAdmin
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#4C4968] hover:text-[#1E1B4B]'
                }`}
              >
                ADMIN
              </button>
              <button
                type="button"
                onClick={() => store.quickSwitchRole('super_admin')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition whitespace-nowrap ${
                  isSuperAdmin
                    ? 'bg-[#1E1B4B] text-white'
                    : 'text-[#4C4968] hover:text-[#1E1B4B]'
                }`}
              >
                SUPER ADMIN
              </button>
            </div>

            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="inline-flex items-center gap-1 font-semibold text-[#7C3AED] hover:underline whitespace-nowrap"
            >
              <KeyRound className="h-3 w-3" />
              Login PIN
            </button>
          </div>

          {/* Right: Export Excel, Export PDF, Install Aplikasi (PWA) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E1B4B]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#1E1B4B] hover:border-[#7C3AED] whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#10B981]" />
              Export Excel
            </button>

            <button
              type="button"
              onClick={handleExportPDF}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E1B4B]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#1E1B4B] hover:border-[#7C3AED] whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5 text-[#7C3AED]" />
              Export PDF
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallPWA}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C3AED] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#6D28D9] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Install Aplikasi (PWA)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'beranda' && (
          <>
            <HeroSection
              isOnline={isOnline}
              leads={store.leads}
              currentUser={store.currentUser}
              onConfirmLead={handleConfirmAILead}
              onConfirmActivity={handleConfirmAIActivity}
              onNavigateTab={setActiveTab}
            />

            {/* Below-fold Quick Operational Snapshot */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
              <PipelineView
                leads={store.leads}
                users={store.users}
                currentUser={store.currentUser}
                onAddLead={store.addLead}
                onUpdateStage={store.updateLeadStage}
                onSelectLead={(lead) => setSelectedLeadId(lead.id)}
              />
            </div>
          </>
        )}

        {activeTab === 'pipeline' && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
            <PipelineView
              leads={store.leads}
              users={store.users}
              currentUser={store.currentUser}
              onAddLead={store.addLead}
              onUpdateStage={store.updateLeadStage}
              onSelectLead={(lead) => setSelectedLeadId(lead.id)}
            />
          </div>
        )}

        {activeTab === 'pelanggan' && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
            <CustomersView
              leads={store.leads}
              activities={store.activities}
              onSelectLead={(lead) => setSelectedLeadId(lead.id)}
              onAddActivity={store.addActivity}
            />
          </div>
        )}

        {activeTab === 'analitik' && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
            <AnalyticsView
              leads={store.leads}
              activities={store.activities}
              users={store.users}
              targets={store.targets}
              onSelectLead={(lead) => setSelectedLeadId(lead.id)}
            />
          </div>
        )}

        {activeTab === 'kop' && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
            <KopLaporanView
              key={`${store.kopLaporan.companyName}-${store.kopLaporan.logoBase64 ? 'logo' : 'nologo'}`}
              kop={store.kopLaporan}
              currentUser={store.currentUser}
              onSaveKop={store.updateKopLaporan}
              onRequestSwitchSuperAdmin={() => setLoginOpen(true)}
              onExportExcel={handleExportExcel}
              onExportPDF={handleExportPDF}
            />
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
            <AdminGovernanceView
              currentUser={store.currentUser}
              users={store.users}
              targets={store.targets}
              auditLog={store.auditLog}
              onUpdateTargets={store.updateTargets}
              onAddUser={store.addUser}
              onToggleUserActive={store.toggleUserActive}
              onUpdateUserTarget={store.updateUserTarget}
              onResetDemoData={() => {
                store.resetDemoData();
                showToast('Data demo berhasil direset ke kondisi awal.');
              }}
            />
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1E1B4B]/15 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 text-xs text-[#4C4968]">
          <div className="flex items-center gap-2">
            <span className="font-pixel text-base font-bold text-[#1E1B4B]">LvarCrm</span>
            <span aria-hidden="true">·</span>
            <span>ERP CRM Berbasis PWA · Penyimpanan Offline-First</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('kop')}
              className="hover:text-[#7C3AED]"
            >
              Kop & Logo Laporan
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              className="hover:text-[#7C3AED]"
            >
              Unduh Laporan PDF
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-xl border-2 border-[#1E1B4B] bg-[#7C3AED] px-4 py-2.5 text-xs font-bold text-white pixel-shadow-indigo">
          {toast}
        </div>
      )}

      {/* Login Modal */}
      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        currentUser={store.currentUser}
        onLogin={store.loginWithCredentials}
      />

      {/* 360° Customer Drawer */}
      <Customer360Drawer
        lead={selectedLead}
        activities={store.activities}
        users={store.users}
        currentUser={store.currentUser}
        onClose={() => setSelectedLeadId(null)}
        onUpdateStage={store.updateLeadStage}
        onUpdateDetails={store.updateLeadDetails}
        onReassignLead={store.reassignLead}
        onDeleteLead={store.deleteLead}
        onAddActivity={store.addActivity}
      />

      {/* PWA Install Guide Modal (for iOS Safari or Desktop Manual Install) */}
      {pwaGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B4B]/60 p-4">
          <div className="w-full max-w-sm rounded-2xl border-2 border-[#1E1B4B] bg-white p-6 pixel-shadow-indigo">
            <div className="flex items-center justify-between border-b border-[#1E1B4B]/10 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-[#7C3AED]" />
                <h3 className="font-pixel text-xl font-bold text-[#1E1B4B]">
                  Install LvarCrm (PWA)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPwaGuideOpen(false)}
                className="rounded-lg p-1 text-[#4C4968] hover:bg-[#F5F3FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2 text-xs text-[#4C4968] list-decimal pl-4">
                <li>
                  Ketuk tombol <strong>Bagikan (Share)</strong> pada bilah Safari di iPhone/iPad Anda.
                </li>
                <li>
                  Gulir ke bawah dan pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
                </li>
                <li>
                  Ketuk <strong>Tambah</strong> untuk membuka LvarCrm sebagai aplikasi mandiri.
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2 text-xs text-[#4C4968] list-decimal pl-4">
                <li>
                  Buka menu browser Chrome/Edge (ikon tiga titik atau ikon instalasi di kanan bilah alamat).
                </li>
                <li>
                  Pilih <strong>Install LvarCrm</strong> atau <strong>Tambahkan ke Layar Utama</strong> di HP Android.
                </li>
                <li>
                  Seluruh data pipeline dan laporan tetap tersimpan secara offline-first di perangkat Anda.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setPwaGuideOpen(false)}
              className="mt-5 w-full rounded-xl bg-[#7C3AED] py-2 text-xs font-bold text-white"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
