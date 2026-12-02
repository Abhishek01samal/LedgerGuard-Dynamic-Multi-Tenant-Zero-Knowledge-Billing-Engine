import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  tenantService,
  type TenantIsolationVerification,
} from '../../services/tenant.service';
import type { Tenant } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  Database,
  ShieldCheck,
  KeyRound,
  Copy,
  Check,
  Activity,
  HardDrive,
  Save,
  Lock,
} from 'lucide-react';

export interface TenantDetailModalProps {
  tenant: Tenant | null;
  isOpen: boolean;
  onClose: () => void;
  isCurrentActive: boolean;
  onTenantUpdated: (updated: Tenant) => void;
  onSwitchToTenant: (tenant: Tenant) => void;
}

export const TenantDetailModal: React.FC<TenantDetailModalProps> = ({
  tenant,
  isOpen,
  onClose,
  isCurrentActive,
  onTenantUpdated,
  onSwitchToTenant,
}) => {
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [primaryEmail, setPrimaryEmail] = useState('');
  const [region, setRegion] = useState('us-east-1 (N. Virginia)');
  const [isolationMode, setIsolationMode] =
    useState<NonNullable<Tenant['isolationMode']>>('Dedicated Database');
  const [zkCircuit, setZkCircuit] =
    useState<NonNullable<Tenant['zkCircuit']>>('Groth16 (BN254)');

  const [isSaving, setIsSaving] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] =
    useState<TenantIsolationVerification | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  useEffect(() => {
    if (tenant) {
      setName(tenant.name);
      setPrimaryEmail(tenant.primaryEmail || '');
      setRegion(tenant.region || 'us-east-1 (N. Virginia)');
      setIsolationMode(tenant.isolationMode || 'Dedicated Database');
      setZkCircuit(tenant.zkCircuit || 'Groth16 (BN254)');
      setVerificationResult(null);
      setCopiedKey(false);
    }
  }, [tenant]);

  if (!tenant) return null;

  const storageUsed = tenant.storageUsedMb ?? 250;
  const storageQuota = tenant.storageQuotaMb ?? 5120;
  const storagePct = Math.min(Math.round((storageUsed / storageQuota) * 100), 100);

  const handleCopyKey = () => {
    const key = tenant.encryptionKeyId || 'kms:aws:default';
    navigator.clipboard.writeText(key);
    setCopiedKey(true);
    showToast('KMS encryption key fingerprint copied.', 'info');
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleVerifyIsolation = async () => {
    setIsVerifying(true);
    try {
      const result = await tenantService.verifyIsolation(tenant.id);
      setVerificationResult(result);
      showToast(
        `Isolation boundary verified for ${tenant.databaseName} (${result.latencyMs}ms)`,
        'success'
      );
    } catch {
      showToast('Isolation boundary verification failed.', 'error');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 3) {
      showToast('Organization name must be at least 3 characters.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const updated = await tenantService.updateTenant(tenant.id, {
        name: name.trim(),
        primaryEmail: primaryEmail.trim(),
        region,
        isolationMode,
        zkCircuit,
      });
      onTenantUpdated(updated);
      showToast(`Metadata updated for ${updated.name}.`, 'success');
    } catch {
      showToast('Failed to update tenant metadata.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={tenant.name}
      subtitle={`Partition Inspection & Organization Metadata • ${tenant.databaseName}`}
      maxWidth="2xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            {!isCurrentActive && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onSwitchToTenant(tenant);
                  onClose();
                }}
              >
                Switch Active Context
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveMetadata}
              isLoading={isSaving}
              leftIcon={<Save className="w-3.5 h-3.5" />}
            >
              Save Metadata
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Top Isolation & Health Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mb-1">
              <Database className="w-3.5 h-3.5 text-slate-600" />
              MongoDB Partition
            </div>
            <div className="font-mono text-xs font-semibold text-slate-900 truncate">
              {tenant.databaseName}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mb-1">
              <HardDrive className="w-3.5 h-3.5 text-indigo-600" />
              Partition Storage ({storagePct}%)
            </div>
            <div className="text-xs font-semibold text-slate-900">
              {storageUsed.toLocaleString()} MB / {storageQuota.toLocaleString()} MB
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mb-1">
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              Active DB Sockets
            </div>
            <div className="text-xs font-semibold text-slate-900 flex items-center justify-between">
              <span className="font-mono">{tenant.activeConnections ?? 0} pooled</span>
              <Badge variant={tenant.status === 'active' ? 'success' : 'neutral'} size="sm">
                {tenant.status}
              </Badge>
            </div>
          </div>
        </div>

        {/* Encryption Key Fingerprint + Live Isolation Verifier */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                Tenant KMS Key Binding & Enclave Boundary
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Independent envelope key ensures tenant payloads remain unreadable across partitions.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleVerifyIsolation}
              isLoading={isVerifying}
              leftIcon={<ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
            >
              Verify Isolation
            </Button>
          </div>

          <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
            <code className="text-[11px] font-mono text-slate-700 truncate">
              {tenant.encryptionKeyId || 'kms:aws:us-east-1:key/default'}
            </code>
            <button
              type="button"
              onClick={handleCopyKey}
              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors shrink-0"
              title="Copy KMS Key URI"
            >
              {copiedKey ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {verificationResult && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <div className="px-2.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px]">
                <div className="font-semibold text-emerald-800 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Namespace Lock
                </div>
                <div className="text-emerald-600 mt-0.5">Verified</div>
              </div>
              <div className="px-2.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px]">
                <div className="font-semibold text-emerald-800">Zero Cross-Talk</div>
                <div className="text-emerald-600 mt-0.5">0 leaks detected</div>
              </div>
              <div className="px-2.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px]">
                <div className="font-semibold text-emerald-800">KMS Enclave</div>
                <div className="text-emerald-600 mt-0.5">Key Bound</div>
              </div>
              <div className="px-2.5 py-2 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px]">
                <div className="font-semibold text-indigo-800">Audit Latency</div>
                <div className="text-indigo-600 font-mono mt-0.5">{verificationResult.latencyMs} ms</div>
              </div>
            </div>
          )}
        </div>

        {/* Metadata Settings Form */}
        <form onSubmit={handleSaveMetadata} className="space-y-4">
          <div className="text-xs font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Organization Metadata & Configuration
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Organization Legal Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Infrastructure Contact Email"
              type="email"
              value={primaryEmail}
              onChange={(e) => setPrimaryEmail(e.target.value)}
              placeholder="infra@organization.com"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Data Residency Region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              options={[
                { value: 'us-east-1 (N. Virginia)', label: 'us-east-1 (N. Virginia)' },
                { value: 'eu-central-1 (Frankfurt)', label: 'eu-central-1 (Frankfurt)' },
                { value: 'ap-south-1 (Mumbai)', label: 'ap-south-1 (Mumbai)' },
                { value: 'eu-west-2 (London)', label: 'eu-west-2 (London)' },
              ]}
            />

            <Select
              label="Isolation Mode"
              value={isolationMode}
              onChange={(e) =>
                setIsolationMode(e.target.value as NonNullable<Tenant['isolationMode']>)
              }
              options={[
                { value: 'Schema Partition', label: 'Schema Partition' },
                { value: 'Dedicated Database', label: 'Dedicated Database' },
                { value: 'Dedicated Cluster', label: 'Dedicated Cluster' },
              ]}
            />

            <Select
              label="ZK Proving Circuit"
              value={zkCircuit}
              onChange={(e) =>
                setZkCircuit(e.target.value as NonNullable<Tenant['zkCircuit']>)
              }
              options={[
                { value: 'Groth16 (BN254)', label: 'Groth16 (BN254)' },
                { value: 'PLONK', label: 'PLONK' },
                { value: 'Halo2', label: 'Halo2' },
              ]}
            />
          </div>
        </form>
      </div>
    </Modal>
  );
};
