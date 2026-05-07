import { useState, useEffect } from 'react';
import {
  OverlayDrawer,
  DrawerHeader,
  DrawerHeaderTitle,
  DrawerBody,
  Button,
  Field,
  Input,
  Textarea,
  Select,
  Combobox,
  Option,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';
import { Task, TaskCreateInput, TaskUpdateInput, TaskStatus } from '@/types';

const useStyles = makeStyles({
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    overflowY: 'auto',
    flex: '1 1 auto',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: tokens.spacingHorizontalS,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
    flexShrink: 0,
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: tokens.spacingHorizontalM,
  },
  drawerBody: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
});

interface Props {
  open: boolean;
  projectId: string;
  editTask: Task | null;
  defaultParentId?: string | null;
  allTasks: Task[];
  onClose: () => void;
  onSave: (input: TaskCreateInput | TaskUpdateInput) => Promise<void>;
}

const STATUSES: TaskStatus[] = ['Not Started', 'In Progress', 'Done'];

const toDateInput = (d: Date | string | undefined): string => {
  if (!d) return '';
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toISOString().slice(0, 10);
};

const TaskFormPanel = ({ open, projectId, editTask, defaultParentId, allTasks, onClose, onSave }: Props) => {
  const styles = useStyles();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<TaskStatus>('Not Started');
  const [assignedTo, setAssignedTo] = useState('');
  const [parentTaskId, setParentTaskId] = useState<string>('');
  const [predIds, setPredIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editTask) {
      setName(editTask.name);
      setDescription(editTask.description ?? '');
      setStartDate(toDateInput(editTask.startDate));
      setEndDate(toDateInput(editTask.endDate));
      setStatus(editTask.status);
      setAssignedTo(editTask.assignedTo ?? '');
      setParentTaskId(editTask.parentTaskId ?? '');
      setPredIds(
        editTask.predecessorIds
          ? editTask.predecessorIds.split(',').map((s) => s.trim()).filter(Boolean)
          : []
      );
    } else {
      setName('');
      setDescription('');
      setStartDate('');
      setEndDate('');
      setStatus('Not Started');
      setAssignedTo('');
      setParentTaskId(defaultParentId ?? '');
      setPredIds([]);
    }
    setErrors({});
  }, [open, editTask, defaultParentId]);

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
      const maxOrder =
        allTasks.length > 0 ? Math.max(...allTasks.map((t) => t.order)) + 1 : 1;
      const base = {
        projectId,
        name: name.trim(),
        description: description.trim(),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status,
        assignedTo: assignedTo.trim(),
        parentTaskId: parentTaskId || null,
        predecessorIds: predIds.join(','),
        order: editTask?.order ?? maxOrder,
      };
      if (editTask) {
        await onSave({ ...base, taskId: editTask.taskId } as TaskUpdateInput);
      } else {
        await onSave(base as TaskCreateInput);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const potentialParents = allTasks.filter((t) => t.taskId !== editTask?.taskId);
  const potentialPreds = allTasks.filter((t) => t.taskId !== editTask?.taskId);

  return (
    <OverlayDrawer
      open={open}
      onOpenChange={(_, d) => { if (!d.open) onClose(); }}
      position="end"
      size="medium"
    >
      <DrawerHeader>
        <DrawerHeaderTitle
          action={
            <Button
              appearance="subtle"
              aria-label="Close panel"
              icon={<Dismiss24Regular />}
              onClick={onClose}
            />
          }
        >
          {editTask ? 'Edit Task' : 'New Task'}
        </DrawerHeaderTitle>
      </DrawerHeader>

      <DrawerBody className={styles.drawerBody}>
        <div className={styles.body}>
          <Field
            label="Name"
            required
            validationMessage={errors.name}
            validationState={errors.name ? 'error' : 'none'}
          >
            <Input value={name} onChange={(_, d) => setName(d.value)} placeholder="Task name" />
          </Field>

          <Field label="Description">
            <Textarea
              value={description}
              onChange={(_, d) => setDescription(d.value)}
              rows={3}
              placeholder="Optional description"
            />
          </Field>

          <div className={styles.row}>
            <Field
              label="Start Date"
              required
              validationMessage={errors.startDate}
              validationState={errors.startDate ? 'error' : 'none'}
            >
              <Input type="date" value={startDate} onChange={(_, d) => setStartDate(d.value)} />
            </Field>
            <Field
              label="End Date"
              required
              validationMessage={errors.endDate}
              validationState={errors.endDate ? 'error' : 'none'}
            >
              <Input type="date" value={endDate} onChange={(_, d) => setEndDate(d.value)} />
            </Field>
          </div>

          <div className={styles.row}>
            <Field label="Status">
              <Select value={status} onChange={(_, d) => setStatus(d.value as TaskStatus)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </Field>
            <Field label="Assigned To">
              <Input
                value={assignedTo}
                onChange={(_, d) => setAssignedTo(d.value)}
                placeholder="Name"
              />
            </Field>
          </div>

          <Field label="Parent Task">
            <Select value={parentTaskId} onChange={(_, d) => setParentTaskId(d.value)}>
              <option value="">— None (top-level) —</option>
              {potentialParents.map((t) => (
                <option key={t.taskId} value={t.taskId}>{t.name}</option>
              ))}
            </Select>
          </Field>

          <Field label="Predecessors">
            <Combobox
              multiselect
              selectedOptions={predIds}
              onOptionSelect={(_, d) => setPredIds(d.selectedOptions)}
              placeholder="Select predecessors…"
            >
              {potentialPreds.map((t) => (
                <Option key={t.taskId} value={t.taskId}>{t.name}</Option>
              ))}
            </Combobox>
          </Field>
        </div>

        <div className={styles.footer}>
          <Button appearance="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button appearance="primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : editTask ? 'Save' : 'Create'}
          </Button>
        </div>
      </DrawerBody>
    </OverlayDrawer>
  );
};

export default TaskFormPanel;
