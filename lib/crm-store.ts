'use client';

import { useCallback, useSyncExternalStore } from 'react';
import {
  SEED_ACTIVITIES,
  SEED_AUDIT_LOG,
  SEED_KOP_CONFIG,
  SEED_LEADS,
  SEED_TARGET_CONFIG,
  SEED_USERS,
} from './crm-seed';
import {
  ActivityType,
  AuditLogEntry,
  CRMActivity,
  CRMUser,
  KopSuratConfig,
  Lead,
  LeadStage,
  LostReason,
  TargetConfig,
  UserRole,
} from './crm-types';
import { getNowTimestamp, getStageStyle, getTodayISO } from './crm-helpers';

const KEYS = {
  leads: 'lvarcrm_leads_v1',
  activities: 'lvarcrm_activities_v1',
  kopLaporan: 'lvarcrm_kop_laporan_v1',
  auditLog: 'lvarcrm_audit_log_v1',
  users: 'lvarcrm_users_v1',
  targets: 'lvarcrm_targets_v1',
  sessionUserId: 'lvarcrm_session_user_id_v1',
};

interface CRMStateSnapshot {
  leads: Lead[];
  activities: CRMActivity[];
  kopLaporan: KopSuratConfig;
  auditLog: AuditLogEntry[];
  users: CRMUser[];
  targets: TargetConfig;
  currentUserId: string;
}

const SERVER_SNAPSHOT: CRMStateSnapshot = {
  leads: SEED_LEADS,
  activities: SEED_ACTIVITIES,
  kopLaporan: SEED_KOP_CONFIG,
  auditLog: SEED_AUDIT_LOG,
  users: SEED_USERS,
  targets: SEED_TARGET_CONFIG,
  currentUserId: 'usr-admin',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors cleanly
  }
}

let clientState: CRMStateSnapshot | null = null;
const listeners = new Set<() => void>();

function loadClientSnapshot(): CRMStateSnapshot {
  if (clientState) return clientState;
  const loaded: CRMStateSnapshot = {
    leads: readStorage<Lead[]>(KEYS.leads, SEED_LEADS),
    activities: readStorage<CRMActivity[]>(KEYS.activities, SEED_ACTIVITIES),
    kopLaporan: readStorage<KopSuratConfig>(KEYS.kopLaporan, SEED_KOP_CONFIG),
    auditLog: readStorage<AuditLogEntry[]>(KEYS.auditLog, SEED_AUDIT_LOG),
    users: readStorage<CRMUser[]>(KEYS.users, SEED_USERS),
    targets: readStorage<TargetConfig>(KEYS.targets, SEED_TARGET_CONFIG),
    currentUserId: readStorage<string>(KEYS.sessionUserId, 'usr-admin'),
  };
  writeStorage(KEYS.leads, loaded.leads);
  writeStorage(KEYS.activities, loaded.activities);
  writeStorage(KEYS.kopLaporan, loaded.kopLaporan);
  writeStorage(KEYS.auditLog, loaded.auditLog);
  writeStorage(KEYS.users, loaded.users);
  writeStorage(KEYS.targets, loaded.targets);
  writeStorage(KEYS.sessionUserId, loaded.currentUserId);
  clientState = loaded;
  return clientState;
}

function updateClientSnapshot(updater: (prev: CRMStateSnapshot) => CRMStateSnapshot) {
  const prev = loadClientSnapshot();
  const next = updater(prev);
  clientState = next;
  writeStorage(KEYS.leads, next.leads);
  writeStorage(KEYS.activities, next.activities);
  writeStorage(KEYS.kopLaporan, next.kopLaporan);
  writeStorage(KEYS.auditLog, next.auditLog);
  writeStorage(KEYS.users, next.users);
  writeStorage(KEYS.targets, next.targets);
  writeStorage(KEYS.sessionUserId, next.currentUserId);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key && Object.values(KEYS).includes(e.key)) {
      clientState = null;
      loadClientSnapshot();
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

function getSnapshot(): CRMStateSnapshot {
  return loadClientSnapshot();
}

function getServerSnapshot(): CRMStateSnapshot {
  return SERVER_SNAPSHOT;
}

function createAuditEntry(
  actor: CRMUser,
  action: string,
  detail: string
): AuditLogEntry {
  return {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: getNowTimestamp(),
    actorName: actor.name,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    detail,
  };
}

export function useCRMStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const currentUser: CRMUser =
    state.users.find((u) => u.id === state.currentUserId && u.active) ||
    state.users.find((u) => u.active) ||
    SEED_USERS[0];

  const loginWithCredentials = useCallback(
    (email: string, pin: string): { ok: boolean; error?: string; user?: CRMUser } => {
      const snap = loadClientSnapshot();
      const normalized = email.trim().toLowerCase();
      const found = snap.users.find(
        (u) => u.email.toLowerCase() === normalized && u.pin === pin.trim()
      );
      if (!found) {
        return {
          ok: false,
          error: 'Email atau PIN tidak cocok. Periksa kembali kredensial Anda.',
        };
      }
      if (!found.active) {
        return {
          ok: false,
          error: 'Akun ini sedang dinonaktifkan oleh Super Admin.',
        };
      }
      updateClientSnapshot((prev) => ({
        ...prev,
        currentUserId: found.id,
        auditLog: [
          createAuditEntry(
            found,
            'LOGIN',
            `Masuk sebagai ${found.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'} (${found.email}).`
          ),
          ...prev.auditLog,
        ].slice(0, 200),
      }));
      return { ok: true, user: found };
    },
    []
  );

  const quickSwitchRole = useCallback((role: UserRole) => {
    updateClientSnapshot((prev) => {
      const targetUser =
        prev.users.find((u) => u.role === role && u.active) ||
        SEED_USERS.find((u) => u.role === role)!;
      return {
        ...prev,
        currentUserId: targetUser.id,
        auditLog: [
          createAuditEntry(
            targetUser,
            'SWITCH_ROLE',
            `Beralih cepat ke akun ${targetUser.name} (${role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}).`
          ),
          ...prev.auditLog,
        ].slice(0, 200),
      };
    });
  }, []);

  const addLead = useCallback(
    (payload: Omit<Lead, 'id' | 'createdAt' | 'probability'> & { probability?: number }) => {
      const stageMeta = getStageStyle(payload.stage);
      const newLead: Lead = {
        ...payload,
        id: `ld-${Date.now()}`,
        createdAt: getTodayISO(),
        probability: payload.probability ?? stageMeta.defaultProb,
        closedAt:
          payload.stage === 'Won' || payload.stage === 'Lost' ? getTodayISO() : undefined,
      };
      updateClientSnapshot((prev) => {
        const actor =
          prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
        return {
          ...prev,
          leads: [newLead, ...prev.leads],
          auditLog: [
            createAuditEntry(
              actor,
              'TAMBAH_LEAD',
              `Menambahkan lead ${newLead.companyName} (${newLead.stage}, Rp ${newLead.value.toLocaleString('id-ID')}).`
            ),
            ...prev.auditLog,
          ].slice(0, 200),
        };
      });
      return newLead;
    },
    []
  );

  const updateLeadStage = useCallback(
    (leadId: string, newStage: LeadStage, lostReason?: LostReason) => {
      updateClientSnapshot((prev) => {
        const actor =
          prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
        const target = prev.leads.find((l) => l.id === leadId);
        const meta = getStageStyle(newStage);
        const nextLeads = prev.leads.map((lead) =>
          lead.id === leadId
            ? {
                ...lead,
                stage: newStage,
                probability: meta.defaultProb,
                closedAt:
                  newStage === 'Won' || newStage === 'Lost' ? getTodayISO() : undefined,
                lostReason:
                  newStage === 'Lost'
                    ? lostReason || lead.lostReason || 'Harga'
                    : undefined,
              }
            : lead
        );
        return {
          ...prev,
          leads: nextLeads,
          auditLog: target
            ? [
                createAuditEntry(
                  actor,
                  'UPDATE_STAGE',
                  `Mengubah tahap ${target.companyName}: ${target.stage} -> ${newStage}${lostReason ? ` (${lostReason})` : ''}.`
                ),
                ...prev.auditLog,
              ].slice(0, 200)
            : prev.auditLog,
        };
      });
    },
    []
  );

  const updateLeadDetails = useCallback((leadId: string, patch: Partial<Lead>) => {
    updateClientSnapshot((prev) => {
      const actor =
        prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
      const target = prev.leads.find((l) => l.id === leadId);
      return {
        ...prev,
        leads: prev.leads.map((lead) =>
          lead.id === leadId ? { ...lead, ...patch } : lead
        ),
        auditLog: target
          ? [
              createAuditEntry(
                actor,
                'EDIT_LEAD',
                `Memperbarui data prospek ${target.companyName}.`
              ),
              ...prev.auditLog,
            ].slice(0, 200)
          : prev.auditLog,
      };
    });
  }, []);

  const reassignLead = useCallback((leadId: string, newPicId: string) => {
    updateClientSnapshot((prev) => {
      const actor =
        prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
      if (actor.role !== 'super_admin') return prev;
      const pic = prev.users.find((u) => u.id === newPicId);
      const target = prev.leads.find((l) => l.id === leadId);
      if (!pic || !target) return prev;
      return {
        ...prev,
        leads: prev.leads.map((lead) =>
          lead.id === leadId ? { ...lead, picId: pic.id, picName: pic.name } : lead
        ),
        auditLog: [
          createAuditEntry(
            actor,
            'REASSIGN_LEAD',
            `Memindahkan PIC ${target.companyName} dari ${target.picName} ke ${pic.name}.`
          ),
          ...prev.auditLog,
        ].slice(0, 200),
      };
    });
  }, []);

  const deleteLead = useCallback((leadId: string) => {
    updateClientSnapshot((prev) => {
      const actor =
        prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
      if (actor.role !== 'super_admin') return prev;
      const target = prev.leads.find((l) => l.id === leadId);
      return {
        ...prev,
        leads: prev.leads.filter((l) => l.id !== leadId),
        activities: prev.activities.filter((a) => a.leadId !== leadId),
        auditLog: target
          ? [
              createAuditEntry(
                actor,
                'HAPUS_LEAD',
                `Menghapus master data prospek ${target.companyName}.`
              ),
              ...prev.auditLog,
            ].slice(0, 200)
          : prev.auditLog,
      };
    });
  }, []);

  const addActivity = useCallback(
    (payload: {
      leadId: string;
      companyName: string;
      type: ActivityType;
      summary: string;
      outcome: string;
    }) => {
      updateClientSnapshot((prev) => {
        const actor =
          prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
        const entry: CRMActivity = {
          id: `act-${Date.now()}`,
          leadId: payload.leadId,
          companyName: payload.companyName,
          type: payload.type,
          summary: payload.summary,
          outcome: payload.outcome,
          date: getNowTimestamp(),
          createdById: actor.id,
          createdByName: actor.name,
        };
        return {
          ...prev,
          activities: [entry, ...prev.activities],
          auditLog: [
            createAuditEntry(
              actor,
              'LOG_AKTIVITAS',
              `Mencatat ${payload.type} untuk ${payload.companyName}: ${payload.summary.slice(0, 60)}.`
            ),
            ...prev.auditLog,
          ].slice(0, 200),
        };
      });
    },
    []
  );

  const updateKopLaporan = useCallback((nextKop: KopSuratConfig) => {
    updateClientSnapshot((prev) => {
      const actor =
        prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
      if (actor.role !== 'super_admin') return prev;
      return {
        ...prev,
        kopLaporan: nextKop,
        auditLog: [
          createAuditEntry(
            actor,
            'UPDATE_KOP_SURAT',
            `Memperbarui Kop & Logo Laporan (${nextKop.companyName}).`
          ),
          ...prev.auditLog,
        ].slice(0, 200),
      };
    });
  }, []);

  const updateTargets = useCallback((nextTargets: TargetConfig) => {
    updateClientSnapshot((prev) => {
      const actor =
        prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
      if (actor.role !== 'super_admin') return prev;
      return {
        ...prev,
        targets: nextTargets,
        auditLog: [
          createAuditEntry(
            actor,
            'UPDATE_TARGET',
            `Menetapkan target closing bulanan Rp ${nextTargets.monthlyRevenueTarget.toLocaleString('id-ID')} & Win Rate ${nextTargets.targetWinRate}%.`
          ),
          ...prev.auditLog,
        ].slice(0, 200),
      };
    });
  }, []);

  const addUser = useCallback((newUser: Omit<CRMUser, 'id'>) => {
    updateClientSnapshot((prev) => {
      const actor =
        prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
      if (actor.role !== 'super_admin') return prev;
      const created: CRMUser = { ...newUser, id: `usr-${Date.now()}` };
      return {
        ...prev,
        users: [...prev.users, created],
        auditLog: [
          createAuditEntry(
            actor,
            'TAMBAH_USER',
            `Menambahkan akun ${created.name} (${created.email}) dengan role ${created.role}.`
          ),
          ...prev.auditLog,
        ].slice(0, 200),
      };
    });
  }, []);

  const toggleUserActive = useCallback((userId: string) => {
    updateClientSnapshot((prev) => {
      const actor =
        prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
      if (actor.role !== 'super_admin' || userId === actor.id) return prev;
      const target = prev.users.find((u) => u.id === userId);
      if (!target) return prev;
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, active: !u.active } : u
        ),
        auditLog: [
          createAuditEntry(
            actor,
            'STATUS_USER',
            `${target.active ? 'Menonaktifkan' : 'Mengaktifkan'} akun ${target.email}.`
          ),
          ...prev.auditLog,
        ].slice(0, 200),
      };
    });
  }, []);

  const updateUserTarget = useCallback((userId: string, monthlyTarget: number) => {
    updateClientSnapshot((prev) => {
      const actor =
        prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[0];
      if (actor.role !== 'super_admin') return prev;
      const target = prev.users.find((u) => u.id === userId);
      if (!target) return prev;
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, monthlyTarget } : u
        ),
        auditLog: [
          createAuditEntry(
            actor,
            'TARGET_USER',
            `Mengubah target bulanan ${target.name} menjadi Rp ${monthlyTarget.toLocaleString('id-ID')}.`
          ),
          ...prev.auditLog,
        ].slice(0, 200),
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    updateClientSnapshot((prev) => {
      const actor =
        prev.users.find((u) => u.id === prev.currentUserId) || SEED_USERS[1];
      if (actor.role !== 'super_admin') return prev;
      return {
        leads: SEED_LEADS,
        activities: SEED_ACTIVITIES,
        kopLaporan: SEED_KOP_CONFIG,
        users: SEED_USERS,
        targets: SEED_TARGET_CONFIG,
        currentUserId: actor.id,
        auditLog: [
          createAuditEntry(
            actor,
            'RESET_DEMO',
            'Mereset seluruh data ERP CRM ke kondisi demo awal.'
          ),
        ],
      };
    });
  }, []);

  return {
    leads: state.leads,
    activities: state.activities,
    kopLaporan: state.kopLaporan,
    auditLog: state.auditLog,
    users: state.users,
    targets: state.targets,
    currentUser,
    loginWithCredentials,
    quickSwitchRole,
    addLead,
    updateLeadStage,
    updateLeadDetails,
    reassignLead,
    deleteLead,
    addActivity,
    updateKopLaporan,
    updateTargets,
    addUser,
    toggleUserActive,
    updateUserTarget,
    resetDemoData,
  };
}
