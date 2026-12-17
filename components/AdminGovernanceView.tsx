'use client';

import React, { useState } from 'react';
import {
  History,
  RotateCcw,
  ShieldAlert,
  Target,
  UserPlus,
  Users,
} from 'lucide-react';
import { formatRupiah } from '@/lib/crm-helpers';
import {
  AuditLogEntry,
  CRMUser,
  TargetConfig,
  UserRole,
} from '@/lib/crm-types';

interface AdminGovernanceViewProps {
  currentUser: CRMUser;
  users: CRMUser[];
  targets: TargetConfig;
  auditLog: AuditLogEntry[];
  onUpdateTargets: (next: TargetConfig) => void;
  onAddUser: (user: Omit<CRMUser, 'id'>) => void;
  onToggleUserActive: (userId: string) => void;
  onUpdateUserTarget: (userId: string, monthlyTarget: number) => void;
  onResetDemoData: () => void;
}

export default function AdminGovernanceView({
  currentUser,
  users,
  targets,
  auditLog,
  onUpdateTargets,
  onAddUser,
  onToggleUserActive,
  onUpdateUserTarget,
  onResetDemoData,
}: AdminGovernanceViewProps) {
  const [revTarget, setRevTarget] = useState(targets.monthlyRevenueTarget);
  const [winTarget, setWinTarget] = useState(targets.targetWinRate);
  const [leadTarget, setLeadTarget] = useState(targets.monthlyLeadTarget);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPin, setNewPin] = useState('4444');
  const [newRole, setNewRole] = useState<UserRole>('admin');
  const [newTitle, setNewTitle] = useState('Sales Executive');
  const [newUserTarget, setNewUserTarget] = useState(150_000_000);
  const [confirmReset, setConfirmReset] = useState(false);

  if (currentUser.role !== 'super_admin') {
    return (
      <div className="rounded-2xl border border-[#EF4444]/30 bg-white p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[#EF4444]" />
        <h3 className="mt-3 font-pixel text-2xl font-bold text-[#1E1B4B]">
          Akses Khusus Super Admin
        </h3>
        <p className="mt-1 text-sm text-[#4C4968]">
          Manajemen akun Admin, pengaturan target penjualan, audit log, dan reset data demo hanya tersedia untuk Super Admin.
        </p>
      </div>
    );
  }

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTargets({
      monthlyRevenueTarget: Number(revTarget) || 0,
      targetWinRate: Number(winTarget) || 0,
      monthlyLeadTarget: Number(leadTarget) || 0,
    });
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    onAddUser({
      name: newName.trim(),
      email: newEmail.trim().toLowerCase(),
      pin: newPin.trim() || '1111',
      role: newRole,
      title: newTitle.trim() || 'Sales Rep',
      monthlyTarget: Number(newUserTarget) || 150_000_000,
      active: true,
    });
    setNewName('');
    setNewEmail('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-[#1E1B4B]/15 bg-white p-4">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-[#1E1B4B]">
            Panel Super Admin · User, Target & Audit Log
          </h2>
          <p className="text-xs text-[#4C4968]">
            Kelola tim sales, tetapkan target konversi bulanan, tinjau riwayat audit sistem, atau reset data demo.
          </p>
        </div>

        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#FEF2F2] px-4 py-2 text-xs font-bold text-[#EF4444] hover:bg-[#FEE2E2] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Data Demo
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#EF4444]">Reset semua data?</span>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-[#EF4444] px-3.5 py-2 text-xs font-bold text-white"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-[#1E1B4B]/20 px-3 py-2 text-xs font-semibold text-[#4C4968]"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Targets & Add User */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Global Targets (5 cols) */}
        <form
          onSubmit={handleSaveTargets}
          className="lg:col-span-5 rounded-2xl border border-[#1E1B4B]/15 bg-white p-5 space-y-4 text-xs"
        >
          <div className="flex items-center gap-2 border-b border-[#1E1B4B]/10 pb-3">
            <Target className="h-4 w-4 text-[#7C3AED]" />
            <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
              Target Penjualan & Konversi
            </h3>
          </div>

          <div>
            <label className="block font-semibold text-[#1E1B4B]">
              Target Closing Bulanan Tim (Rp)
            </label>
            <input
              type="number"
              value={revTarget}
              onChange={(e) => setRevTarget(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] tabular-nums"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#1E1B4B]">
                Target Win Rate (%)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={winTarget}
                onChange={(e) => setWinTarget(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#1E1B4B]">
                Target Lead Baru / Bln
              </label>
              <input
                type="number"
                min={1}
                value={leadTarget}
                onChange={(e) => setLeadTarget(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#7C3AED] py-2.5 text-xs font-bold text-white hover:bg-[#6D28D9]"
          >
            Simpan Target Perusahaan
          </button>
        </form>

        {/* Add User Form (7 cols) */}
        <form
          onSubmit={handleCreateUser}
          className="lg:col-span-7 rounded-2xl border border-[#1E1B4B]/15 bg-white p-5 space-y-4 text-xs"
        >
          <div className="flex items-center gap-2 border-b border-[#1E1B4B]/10 pb-3">
            <UserPlus className="h-4 w-4 text-[#7C3AED]" />
            <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
              Tambah Akun Admin / Super Admin
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-[#1E1B4B]">Nama Lengkap *</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Dewi Lestari"
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#1E1B4B]">Email Login *</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="dewi@lvarcrm.id"
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#1E1B4B]">PIN (4 digit)</label>
              <input
                type="text"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#1E1B4B]">Role Akses</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B]"
              >
                <option value="admin">Admin CRM</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#1E1B4B]">Jabatan</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#1E1B4B]">Target / Bln (Rp)</label>
              <input
                type="number"
                value={newUserTarget}
                onChange={(e) => setNewUserTarget(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF9FF] px-3 py-2 text-sm text-[#1E1B4B] tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-[#1E1B4B] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#7C3AED]"
            >
              Buat Akun Pengguna
            </button>
          </div>
        </form>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[#1E1B4B]/10 px-5 py-3.5">
          <Users className="h-4 w-4 text-[#7C3AED]" />
          <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
            Daftar Pengguna Terdaftar ({users.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#1E1B4B]/10 bg-[#F5F3FF] font-bold text-[#1E1B4B]">
                <th className="px-4 py-2.5">Nama & Jabatan</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">PIN</th>
                <th className="px-4 py-2.5 text-right">Target Bulanan</th>
                <th className="px-4 py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E1B4B]/10">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#1E1B4B]">{u.name}</div>
                    <div className="text-[#4C4968]">{u.title}</div>
                  </td>
                  <td className="px-4 py-3 text-[#4C4968]">{u.email}</td>
                  <td className="px-4 py-3 font-bold text-[#7C3AED]">
                    {u.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[#4C4968]">{u.pin}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <input
                      type="number"
                      value={u.monthlyTarget}
                      onChange={(e) =>
                        onUpdateUserTarget(u.id, Number(e.target.value) || 0)
                      }
                      className="w-32 rounded-lg border border-[#1E1B4B]/15 bg-[#FAF9FF] px-2 py-1 text-right text-xs font-semibold text-[#1E1B4B]"
                    />
                    <div className="mt-0.5 text-[10px] text-[#4C4968]">
                      {formatRupiah(u.monthlyTarget)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={u.id === currentUser.id}
                      onClick={() => onToggleUserActive(u.id)}
                      className={`rounded-lg px-3 py-1 font-bold ${
                        u.active
                          ? 'bg-[#10B981]/15 text-[#10B981]'
                          : 'bg-[#EF4444]/15 text-[#EF4444]'
                      } disabled:opacity-50`}
                    >
                      {u.id === currentUser.id
                        ? 'Aktif (Anda)'
                        : u.active
                        ? 'Aktif'
                        : 'Nonaktif'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log */}
      <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-5">
        <div className="flex items-center gap-2 border-b border-[#1E1B4B]/10 pb-3">
          <History className="h-4 w-4 text-[#7C3AED]" />
          <h3 className="font-pixel text-lg font-bold text-[#1E1B4B]">
            Audit Log Aktivitas Sistem ({auditLog.length})
          </h3>
        </div>

        <div className="mt-3 max-h-80 overflow-y-auto divide-y divide-[#1E1B4B]/10 text-xs">
          {auditLog.map((log) => (
            <div
              key={log.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2.5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#7C3AED]">{log.action}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#1E1B4B]">{log.actorName}</span>
                  <span className="text-[#4C4968]">
                    ({log.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
                  </span>
                </div>
                <p className="mt-0.5 text-[#4C4968]">{log.detail}</p>
              </div>
              <span className="text-[#4C4968] tabular-nums shrink-0">
                {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
