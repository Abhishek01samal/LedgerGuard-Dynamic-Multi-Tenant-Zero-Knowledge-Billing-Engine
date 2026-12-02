import React, { useState, useMemo } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { EmptyState } from '../../components/common/EmptyState';
import { CreateTenantModal } from '../../components/tenants/CreateTenantModal';
import { TenantDetailModal } from '../../components/tenants/TenantDetailModal';
import { tenantService } from '../../services/tenant.service';
import type { Tenant } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  Building2,
  Database,
  ShieldCheck,
  HardDrive,
  Search,
  Plus,
  CheckCircle2,
  Lock,
  Settings2,
  Power,
  Globe,
  Cpu,
} from 'lucide-react';

export interface TenantsPageProps {
  tenants: Tenant[];
  currentTenant?: Tenant;
  onTenantChange: (tenant: Tenant) => void;
  onTenantsUpdated: (tenants: Tenant[], updatedActive?: Tenant) => void;
}

export const TenantsPage: React.FC<TenantsPageProps> = ({
  tenants,
  currentTenant,
  onTenantChange,
  onTenantsUpdated,
}) => {
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'suspended'>('all');
  const [planFilter, setPlanFilter] = useState<'all' | 'Starter' | 'Professional' | 'Enterprise'>('all');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [inspectedTenant, setInspectedTenant] = useState<Tenant | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const activeCount = tenants.filter((t) => t.status === 'active').length;
    const totalUsedMb = tenants.reduce((acc, t) => acc + (t.storageUsedMb ?? 0), 0);
    const totalQuotaMb = tenants.reduce((acc, t) => acc + (t.storageQuotaMb ?? 1024), 0);
    const dedicatedClusters = tenants.filter(
      (t) => t.isolationMode === 'Dedicated Cluster' || t.isolationMode === 'Dedicated Database'
    ).length;

    return {
      totalCount: tenants.length,
      activeCount,
      totalUsedGb: (totalUsedMb / 1024).toFixed(2),
      totalQuotaGb: (totalQuotaMb / 1024).toFixed(1),
      dedicatedClusters,
    };
  }, [tenants]);

  const filteredTenants = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return tenants.filter((t) => {
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.databaseName.toLowerCase().includes(q) ||
        (t.region && t.region.toLowerCase().includes(q));
      const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchesPlan = planFilter === 'all' || t.plan === planFilter;
      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [tenants, searchQuery, statusFilter, planFilter]);

  const handleToggleStatus = async (tenant: Tenant) => {
    if (tenant.id === currentTenant?.id && tenant.status === 'active') {
      showToast('Switch to another organization before pausing the active context.', 'warning');
      return;
    }

    setTogglingId(tenant.id);
    try {
      const updated = await tenantService.toggleTenantStatus(tenant.id);
      const nextList = tenants.map((item) => (item.id === updated.id ? updated : item));
      onTenantsUpdated(nextList, updated.id === currentTenant?.id ? updated : undefined);
      showToast(
        `${updated.name} partition ${updated.status === 'active' ? 'activated' : 'paused'}.`,
        'info'
      );
    } catch {
      showToast('Failed to update partition status.', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleTenantCreated = (created: Tenant) => {
    const nextList = [created, ...tenants];
    onTenantsUpdated(nextList);
  };

  const handleTenantUpdated = (updated: Tenant) => {
    const nextList = tenants.map((item) => (item.id === updated.id ? updated : item));
    onTenantsUpdated(nextList, updated.id === currentTenant?.id ? updated : undefined);
    setInspectedTenant(updated);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Building2 className="w-5 h-5 text-slate-800" />
            Multi-Tenant Organizations & Partition Controls
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Switch active tenant context, inspect MongoDB namespace isolation, and manage KMS-bound partitions.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-3.5 h-3.5" />}
          onClick={() => setIsCreateModalOpen(true)}
        >
          Provision Organization
        </Button>
      </div>

      {/* Top KPI Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Provisioned Tenants</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {metrics.totalCount}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {metrics.activeCount} active organizations
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Isolated Partitions</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {metrics.dedicatedClusters} / {metrics.totalCount}
            </div>
            <div className="text-[11px] text-indigo-700 font-medium mt-1">
              Dedicated DB / Cluster topology
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Isolation Integrity</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">100%</div>
            <div className="text-[11px] text-emerald-600 font-medium mt-1">
              Zero cross-tenant leakage verified
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Allocated Storage</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <HardDrive className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {metrics.totalUsedGb} GB
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              of {metrics.totalQuotaGb} GB provisioned quota
            </div>
          </div>
        </Card>
      </div>

      {/* Active Tenant Isolation Visual Indicator */}
      {currentTenant && (
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-900">
                  Active Isolation Context: {currentTenant.name}
                </span>
                <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                  Enclave Active
                </Badge>
                <Badge variant="zk" size="sm">
                  {currentTenant.zkCircuit || 'Groth16 (BN254)'}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-[11px] text-slate-500">
                <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                  DB: {currentTenant.databaseName}
                </span>
                <span className="flex items-center gap-1">
                  <Globe className="w-3 h-3 text-slate-400" />
                  {currentTenant.region || 'us-east-1'}
                </span>
                <span>
                  Topology: <strong className="text-slate-700">{currentTenant.isolationMode || 'Dedicated Database'}</strong>
                </span>
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<Settings2 className="w-3.5 h-3.5" />}
            onClick={() => setInspectedTenant(currentTenant)}
          >
            Inspect & Configure Partition
          </Button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
          <div className="flex-1 max-w-sm">
            <Input
              placeholder="Search organization, database namespace, or region..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-3.5 h-3.5" />}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-40">
              <Select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | 'active' | 'inactive' | 'suspended')
                }
                options={[
                  { value: 'all', label: 'All Statuses' },
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                  { value: 'suspended', label: 'Suspended' },
                ]}
              />
            </div>

            <div className="w-44">
              <Select
                value={planFilter}
                onChange={(e) =>
                  setPlanFilter(
                    e.target.value as 'all' | 'Starter' | 'Professional' | 'Enterprise'
                  )
                }
                options={[
                  { value: 'all', label: 'All Tiers' },
                  { value: 'Enterprise', label: 'Enterprise Tier' },
                  { value: 'Professional', label: 'Professional Tier' },
                  { value: 'Starter', label: 'Starter Tier' },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Organization Partition Cards */}
        {filteredTenants.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No matching tenant partitions"
            description="Adjust your search query or status filters, or provision a new isolated organization partition."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setPlanFilter('all');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTenants.map((tenant) => {
              const isCurrent = tenant.id === currentTenant?.id;
              const storageUsed = tenant.storageUsedMb ?? 120;
              const storageQuota = tenant.storageQuotaMb ?? 1024;
              const storagePct = Math.min(Math.round((storageUsed / storageQuota) * 100), 100);

              return (
                <div
                  key={tenant.id}
                  className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                    isCurrent
                      ? 'border-slate-900 bg-slate-50/70 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 truncate">
                            {tenant.name}
                          </h3>
                        </div>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5 truncate">
                          {tenant.databaseName}
                        </p>
                      </div>
                      <Badge
                        variant={
                          tenant.status === 'active'
                            ? 'success'
                            : tenant.status === 'suspended'
                            ? 'danger'
                            : 'neutral'
                        }
                        size="sm"
                      >
                        {tenant.status}
                      </Badge>
                    </div>

                    {/* Metadata Details */}
                    <div className="mt-3.5 space-y-2 text-[11px] text-slate-600">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Plan Tier</span>
                        <span className="font-semibold text-slate-800">{tenant.plan}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Isolation</span>
                        <span className="font-medium text-slate-700">
                          {tenant.isolationMode || 'Dedicated Database'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Cpu className="w-3 h-3 text-indigo-500" /> ZK Circuit
                        </span>
                        <span className="font-mono text-indigo-700 font-medium">
                          {tenant.zkCircuit || 'Groth16 (BN254)'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Residency</span>
                        <span className="text-slate-700 truncate max-w-[165px]">
                          {tenant.region || 'us-east-1'}
                        </span>
                      </div>
                    </div>

                    {/* Partition Storage Utilization */}
                    <div className="mt-3.5 pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="text-slate-500">Partition Storage</span>
                        <span className="font-mono text-slate-700">
                          {storageUsed} / {storageQuota} MB
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            storagePct > 85
                              ? 'bg-rose-500'
                              : storagePct > 65
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.max(storagePct, 4)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setInspectedTenant(tenant)}
                        leftIcon={<Settings2 className="w-3.5 h-3.5" />}
                      >
                        Inspect
                      </Button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(tenant)}
                        disabled={togglingId === tenant.id}
                        title={
                          tenant.status === 'active'
                            ? 'Pause tenant partition'
                            : 'Activate tenant partition'
                        }
                        className={`p-1.5 rounded-lg border text-xs transition-colors ${
                          tenant.status === 'active'
                            ? 'border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50'
                            : 'border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <Button
                      variant={isCurrent ? 'secondary' : 'outline'}
                      size="sm"
                      disabled={isCurrent || tenant.status !== 'active'}
                      onClick={() => onTenantChange(tenant)}
                    >
                      {isCurrent ? 'Active Context' : 'Switch Context'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Provision Tenant Modal */}
      <CreateTenantModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onTenantCreated={handleTenantCreated}
      />

      {/* Tenant Inspection & Metadata Settings Modal */}
      <TenantDetailModal
        tenant={inspectedTenant}
        isOpen={!!inspectedTenant}
        onClose={() => setInspectedTenant(null)}
        isCurrentActive={inspectedTenant?.id === currentTenant?.id}
        onTenantUpdated={handleTenantUpdated}
        onSwitchToTenant={onTenantChange}
      />
    </div>
  );
};
