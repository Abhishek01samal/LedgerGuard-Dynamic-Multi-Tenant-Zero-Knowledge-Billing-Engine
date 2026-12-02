import React, { useState, useMemo } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { tenantService, type CreateTenantDTO } from '../../services/tenant.service';
import type { Tenant } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Building2, Database, ShieldCheck, Mail } from 'lucide-react';

export interface CreateTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTenantCreated: (tenant: Tenant) => void;
}

export const CreateTenantModal: React.FC<CreateTenantModalProps> = ({
  isOpen,
  onClose,
  onTenantCreated,
}) => {
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [primaryEmail, setPrimaryEmail] = useState('');
  const [plan, setPlan] = useState<CreateTenantDTO['plan']>('Professional');
  const [region, setRegion] = useState('us-east-1 (N. Virginia)');
  const [isolationMode, setIsolationMode] =
    useState<CreateTenantDTO['isolationMode']>('Dedicated Database');
  const [zkCircuit, setZkCircuit] = useState<CreateTenantDTO['zkCircuit']>('Groth16 (BN254)');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const previewDatabaseName = useMemo(() => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24);
    return `ledgerguard_tenant_${slug || 'new_org'}`;
  }, [name]);

  const resetForm = () => {
    setName('');
    setPrimaryEmail('');
    setPlan('Professional');
    setRegion('us-east-1 (N. Virginia)');
    setIsolationMode('Dedicated Database');
    setZkCircuit('Groth16 (BN254)');
    setErrors({});
  };

  const handleClose = () => {
    if (!isSubmitting) {
      resetForm();
      onClose();
    }
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 3) {
      nextErrors.name = 'Organization name must be at least 3 characters.';
    }
    if (!primaryEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(primaryEmail)) {
      nextErrors.primaryEmail = 'Enter a valid administrative contact email.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const created = await tenantService.createTenant({
        name,
        primaryEmail,
        plan,
        region,
        isolationMode,
        zkCircuit,
      });
      showToast(`Provisioned isolated partition ${created.databaseName}`, 'success');
      onTenantCreated(created);
      resetForm();
      onClose();
    } catch {
      showToast('Failed to provision tenant partition.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Provision Isolated Organization"
      subtitle="Dynamically allocate a MongoDB tenant partition and dedicated KMS cryptographic key"
      maxWidth="lg"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSubmit}
            isLoading={isSubmitting}
            leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
          >
            Provision Tenant Partition
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Organization Legal Name"
            placeholder="e.g., Meridian Treasury Corp"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
            }}
            error={errors.name}
            leftIcon={<Building2 className="w-3.5 h-3.5" />}
            required
          />

          <Input
            label="Infrastructure Contact Email"
            type="email"
            placeholder="infra@meridiantreasury.io"
            value={primaryEmail}
            onChange={(e) => {
              setPrimaryEmail(e.target.value);
              if (errors.primaryEmail) setErrors((prev) => ({ ...prev, primaryEmail: '' }));
            }}
            error={errors.primaryEmail}
            leftIcon={<Mail className="w-3.5 h-3.5" />}
            required
          />
        </div>

        {/* Dynamic MongoDB Partition Preview */}
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-indigo-600" />
              Dynamic MongoDB Namespace Preview
            </span>
            <Badge variant="zk" size="sm">
              Zero Cross-Talk
            </Badge>
          </div>
          <div className="font-mono text-xs text-slate-900 bg-white px-2.5 py-1.5 rounded border border-slate-200">
            {previewDatabaseName}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Subscription Tier"
            value={plan}
            onChange={(e) => setPlan(e.target.value as CreateTenantDTO['plan'])}
            options={[
              { value: 'Starter', label: 'Starter (1 GB Quota)' },
              { value: 'Professional', label: 'Professional (5 GB Quota)' },
              { value: 'Enterprise', label: 'Enterprise (10 GB Quota)' },
            ]}
          />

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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Tenant Isolation Topology"
            value={isolationMode}
            onChange={(e) => setIsolationMode(e.target.value as CreateTenantDTO['isolationMode'])}
            options={[
              { value: 'Schema Partition', label: 'Schema Partition (Shared Cluster)' },
              { value: 'Dedicated Database', label: 'Dedicated Database (Logical Lock)' },
              { value: 'Dedicated Cluster', label: 'Dedicated Cluster (Physical Isolation)' },
            ]}
          />

          <Select
            label="ZK-SNARK Proving Circuit"
            value={zkCircuit}
            onChange={(e) => setZkCircuit(e.target.value as CreateTenantDTO['zkCircuit'])}
            options={[
              { value: 'Groth16 (BN254)', label: 'Groth16 (BN254)' },
              { value: 'PLONK', label: 'PLONK (Universal Setup)' },
              { value: 'Halo2', label: 'Halo2 (No Trusted Setup)' },
            ]}
          />
        </div>
      </form>
    </Modal>
  );
};
