import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Button,
  Field,
  Input,
  Textarea,
  Select,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';
import { Project, ProjectCreateInput, ProjectUpdateInput, ProjectStatus } from '@/types';

const useStyles = makeStyles({
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: tokens.spacingHorizontalM,
  },
});

interface Props {
  open: boolean;
  project: Project | null;
  clientId: string;
  onClose: () => void;
  onSave: (input: ProjectCreateInput | ProjectUpdateInput) => Promise<void>;
}

const STATUSES: ProjectStatus[] = ['Active', 'On Hold', 'Completed'];

const toDateInput = (d: Date | string | undefined): string => {
  if (!d) return '';
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toISOString().slice(0, 10);
};

const ProjectFormDialog = ({ open, project, clientId, onClose, onSave }: Props) => {
  const styles = useStyles();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('Active');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (project) {
      setName(project.name);
      setDescription(project.description ?? '');
      setStartDate(toDateInput(project.startDate));
      setEndDate(toDateInput(project.endDate));
      setStatus(project.status);
    } else {
      setName('');
      setDescription('');
      setStartDate('');
      setEndDate('');
      setStatus('Active');
    }
    setErrors({});
  }, [open, project]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Name is required';
    if (!startDate) e.startDate = 'Start date is required';
    if (!endDate) e.endDate = 'End date is required';
    if (startDate && endDate && endDate < startDate) e.endDate = 'End date must be after start date';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const base = {
        clientId,
        name: name.trim(),
        description: description.trim(),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status,
      };
      if (project) {
        await onSave({ ...base, projectId: project.projectId } as ProjectUpdateInput);
      } else {
        await onSave(base as ProjectCreateInput);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(_, d) => { if (!d.open) onClose(); }}>
      <DialogSurface>
        <DialogTitle
          action={
            <DialogTrigger action="close">
              <Button appearance="subtle" aria-label="Close" icon={<Dismiss24Regular />} />
            </DialogTrigger>
          }
        >
          {project ? 'Edit Project' : 'New Project'}
        </DialogTitle>
        <DialogBody>
          <DialogContent>
            <div className={styles.form}>
              <Field label="Name" required validationMessage={errors.name} validationState={errors.name ? 'error' : 'none'}>
                <Input value={name} onChange={(_, d) => setName(d.value)} placeholder="Project name" />
              </Field>
              <Field label="Description">
                <Textarea value={description} onChange={(_, d) => setDescription(d.value)} placeholder="Optional description" rows={3} />
              </Field>
              <div className={styles.row}>
                <Field label="Start Date" required validationMessage={errors.startDate} validationState={errors.startDate ? 'error' : 'none'}>
                  <Input type="date" value={startDate} onChange={(_, d) => setStartDate(d.value)} />
                </Field>
                <Field label="End Date" required validationMessage={errors.endDate} validationState={errors.endDate ? 'error' : 'none'}>
                  <Input type="date" value={endDate} onChange={(_, d) => setEndDate(d.value)} />
                </Field>
              </div>
              <Field label="Status">
                <Select value={status} onChange={(_, d) => setStatus(d.value as ProjectStatus)}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
              </Field>
            </div>
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button appearance="primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : project ? 'Save' : 'Create'}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default ProjectFormDialog;
