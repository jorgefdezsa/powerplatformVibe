import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Button,
  Field,
  Input,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { Client, ClientCreateInput, ClientUpdateInput } from '@/types';

const useStyles = makeStyles({
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    minWidth: '340px',
  },
});

interface ClientFormDialogProps {
  open: boolean;
  client?: Client | null;
  onClose: () => void;
  onSave: (input: ClientCreateInput | ClientUpdateInput) => Promise<void>;
}

const empty = { name: '', contactEmail: '', phone: '' };

const ClientFormDialog: React.FC<ClientFormDialogProps> = ({ open, client, onClose, onSave }) => {
  const styles = useStyles();
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<typeof empty>>({});

  useEffect(() => {
    if (open) {
      setForm(client ? { name: client.name, contactEmail: client.contactEmail, phone: client.phone } : empty);
      setErrors({});
    }
  }, [open, client]);

  const validate = () => {
    const e: Partial<typeof empty> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.contactEmail.trim()) {
      e.contactEmail = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) {
      e.contactEmail = 'Enter a valid email';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (client) {
        await onSave({ ...form, clientId: client.clientId } as ClientUpdateInput);
      } else {
        await onSave(form as ClientCreateInput);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const set = (field: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <Dialog open={open} onOpenChange={(_, d) => { if (!d.open) onClose(); }}>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>{client ? 'Edit Client' : 'New Client'}</DialogTitle>
          <DialogContent>
            <div className={styles.form}>
              <Field label="Name" required validationMessage={errors.name}>
                <Input value={form.name} onChange={set('name')} placeholder="Contoso Ltd." />
              </Field>
              <Field label="Contact Email" required validationMessage={errors.contactEmail}>
                <Input value={form.contactEmail} onChange={set('contactEmail')} placeholder="email@company.com" type="email" />
              </Field>
              <Field label="Phone" validationMessage={errors.phone}>
                <Input value={form.phone} onChange={set('phone')} placeholder="+34 91 000 0000" />
              </Field>
            </div>
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button appearance="primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default ClientFormDialog;
