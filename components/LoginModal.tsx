'use client';

import React, { useState } from 'react';
import { KeyRound, Lock, ShieldCheck, UserCheck, X } from 'lucide-react';
import { CRMUser } from '@/lib/crm-types';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: CRMUser;
  onLogin: (email: string, pin: string) => { ok: boolean; error?: string };
}

export default function LoginModal({
  open,
  onClose,
  currentUser,
  onLogin,
}: LoginModalProps) {
  const [email, setEmail] = useState('admin@lvarcrm.id');
  const [pin, setPin] = useState('1111');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = onLogin(email, pin);
    if (!result.ok) {
      setError(result.error || 'Gagal masuk.');
      return;
    }
    onClose();
  };

  const fillDemo = (demoEmail: string, demoPin: string) => {
    setEmail(demoEmail);
    setPin(demoPin);
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B4B]/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border-2 border-[#1E1B4B] bg-[#FAF9FF] p-6 pixel-shadow-indigo">
        <div className="flex items-start justify-between gap-4 border-b border-[#1E1B4B]/15 pb-4">
          <div>
            <h2 className="font-pixel text-2xl font-bold text-[#1E1B4B]">
              Masuk Akun LvarCrm
            </h2>
            <p className="mt-1 text-xs text-[#4C4968]">
              Aktif saat ini: <span className="font-semibold text-[#1E1B4B]">{currentUser.name}</span> ({currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#1E1B4B]/20 p-1.5 text-[#1E1B4B] hover:bg-[#F5F3FF]"
            aria-label="Tutup modal login"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => fillDemo('admin@lvarcrm.id', '1111')}
            className="flex flex-col items-start rounded-xl border border-[#7C3AED]/30 bg-[#F5F3FF] p-3 text-left transition hover:border-[#7C3AED]"
          >
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#7C3AED]">
              <UserCheck className="h-3.5 w-3.5" />
              Demo ADMIN
            </span>
            <span className="mt-1 text-[11px] font-medium text-[#1E1B4B] truncate w-full">
              admin@lvarcrm.id
            </span>
            <span className="text-[11px] text-[#4C4968] tabular-nums">PIN: 1111</span>
          </button>

          <button
            type="button"
            onClick={() => fillDemo('superadmin@lvarcrm.id', '9999')}
            className="flex flex-col items-start rounded-xl border border-[#1E1B4B]/25 bg-white p-3 text-left transition hover:border-[#7C3AED]"
          >
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#1E1B4B]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
              Demo SUPER ADMIN
            </span>
            <span className="mt-1 text-[11px] font-medium text-[#1E1B4B] truncate w-full">
              superadmin@lvarcrm.id
            </span>
            <span className="text-[11px] text-[#4C4968] tabular-nums">PIN: 9999</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#1E1B4B]">
              Email Pengguna
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@lvarcrm.id"
              className="mt-1 w-full rounded-xl border border-[#1E1B4B]/25 bg-white px-3.5 py-2.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E1B4B]">
              PIN Akses (4 digit)
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C4968]" />
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="1111"
                className="w-full rounded-xl border border-[#1E1B4B]/25 bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#1E1B4B] tabular-nums focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs font-medium text-[#EF4444]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#1E1B4B]/20 px-4 py-2 text-sm font-semibold text-[#4C4968] hover:bg-white"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#6D28D9]"
            >
              <KeyRound className="h-4 w-4" />
              Masuk Sekarang
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
