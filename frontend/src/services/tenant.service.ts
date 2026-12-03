import type { Tenant, TenantStatus } from '../types';
import { INITIAL_TENANTS } from './mockData';
import { apiClient } from './api.client';

let tenantsStore: Tenant[] = [...INITIAL_TENANTS];
let activeTenantId = INITIAL_TENANTS[0].id;
apiClient.setActiveTenantContext(activeTenantId);

export interface CreateTenantDTO {
  name: string;
  plan: 'Starter' | 'Professional' | 'Enterprise';
  region: string;
  isolationMode: 'Dedicated Cluster' | 'Dedicated Database' | 'Schema Partition';
  zkCircuit: 'Groth16 (BN254)' | 'PLONK' | 'Halo2';
  primaryEmail: string;
}

export interface TenantIsolationVerification {
  tenantId: string;
  databaseName: string;
  namespaceIsolated: boolean;
  zeroCrossTalkVerified: boolean;
  kmsKeyBound: boolean;
  memoryEnclaveLocked: boolean;
  keyFingerprint: string;
  latencyMs: number;
  verifiedAt: string;
}

function buildTenantSlug(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned.slice(0, 24) || `org_${Date.now().toString().slice(-4)}`;
}

function getQuotaForPlan(plan: Tenant['plan']): number {
  switch (plan) {
    case 'Enterprise':
      return 10240;
    case 'Professional':
      return 5120;
    default:
      return 1024;
  }
}

export const tenantService = {
  async getTenants(): Promise<Tenant[]> {
    return apiClient.get<Tenant[]>('/tenants', undefined, async () => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      return [...tenantsStore];
    });
  },

  async getActiveTenant(): Promise<Tenant> {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return tenantsStore.find((t) => t.id === activeTenantId) || tenantsStore[0];
  },

  setActiveTenant(id: string): void {
    activeTenantId = id;
    apiClient.setActiveTenantContext(id);
  },

  async updateTenant(id: string, updates: Partial<Tenant>): Promise<Tenant> {
    return apiClient.patch<Tenant>(`/tenants/${id}`, updates, undefined, async () => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      const idx = tenantsStore.findIndex((t) => t.id === id);
      if (idx !== -1) {
        const nextQuota = updates.plan
          ? getQuotaForPlan(updates.plan)
          : tenantsStore[idx].storageQuotaMb;
        tenantsStore[idx] = {
          ...tenantsStore[idx],
          ...updates,
          storageQuotaMb: nextQuota,
        };
        return tenantsStore[idx];
      }
      throw new Error(`Tenant ${id} not found.`);
    });
  },

  async createTenant(dto: CreateTenantDTO): Promise<Tenant> {
    return apiClient.post<Tenant>('/tenants', dto, undefined, async () => {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const slug = buildTenantSlug(dto.name);
      const shortId = Math.random().toString(16).slice(2, 6);
      const regionCode = dto.region.split(' ')[0] || 'us-east-1';

      const newTenant: Tenant = {
        id: `tenant-${slug.slice(0, 10)}-${shortId}`,
        name: dto.name.trim(),
        slug,
        databaseName: `ledgerguard_tenant_${slug}`,
        status: 'active',
        plan: dto.plan,
        createdAt: new Date().toISOString().split('T')[0],
        region: dto.region,
        isolationMode: dto.isolationMode,
        zkCircuit: dto.zkCircuit,
        encryptionKeyId: `kms:aws:${regionCode}:key/${slug.slice(0, 4)}-${Math.random().toString(16).slice(2, 10)}`,
        storageUsedMb: 12,
        storageQuotaMb: getQuotaForPlan(dto.plan),
        activeConnections: 4,
        lastAuditAt: new Date().toISOString(),
        primaryEmail: dto.primaryEmail.trim(),
      };

      tenantsStore = [newTenant, ...tenantsStore];
      return newTenant;
    });
  },

  async toggleTenantStatus(id: string): Promise<Tenant> {
    await new Promise((resolve) => setTimeout(resolve, 120));
    const idx = tenantsStore.findIndex((t) => t.id === id);
    if (idx === -1) {
      throw new Error(`Tenant ${id} not found.`);
    }

    const current = tenantsStore[idx];
    const nextStatus: TenantStatus = current.status === 'active' ? 'inactive' : 'active';
    tenantsStore[idx] = {
      ...current,
      status: nextStatus,
      activeConnections: nextStatus === 'active' ? Math.max(current.activeConnections || 0, 4) : 0,
    };
    return tenantsStore[idx];
  },

  async verifyIsolation(id: string): Promise<TenantIsolationVerification> {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const tenant = tenantsStore.find((t) => t.id === id);
    if (!tenant) {
      throw new Error(`Tenant ${id} not found.`);
    }

    const verifiedAt = new Date().toISOString();
    const idx = tenantsStore.findIndex((t) => t.id === id);
    if (idx !== -1) {
      tenantsStore[idx] = { ...tenantsStore[idx], lastAuditAt: verifiedAt };
    }

    return {
      tenantId: tenant.id,
      databaseName: tenant.databaseName,
      namespaceIsolated: true,
      zeroCrossTalkVerified: true,
      kmsKeyBound: true,
      memoryEnclaveLocked: true,
      keyFingerprint: tenant.encryptionKeyId || `kms:aws:us-east-1:key/${tenant.id.slice(-8)}`,
      latencyMs: Math.floor(Math.random() * 14) + 11,
      verifiedAt,
    };
  },
};
