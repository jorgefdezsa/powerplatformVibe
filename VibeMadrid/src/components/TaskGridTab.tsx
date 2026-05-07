import { useState, useMemo } from 'react';
import {
  DataGrid,
  DataGridHeader,
  DataGridHeaderCell,
  DataGridBody,
  DataGridRow,
  DataGridCell,
  TableColumnDefinition,
  createTableColumn,
  Button,
  Text,
  Badge,
  Skeleton,
  SkeletonItem,
  Tooltip,
  Card,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import {
  AddRegular,
  EditRegular,
  DeleteRegular,
  ArrowUpRegular,
  ArrowDownRegular,
  TextBulletListTreeRegular,
} from '@fluentui/react-icons';
import { useTasks } from '@/hooks/useTasks';
import { Task, TaskCreateInput, TaskUpdateInput } from '@/types';
import { ServiceFactory } from '@/services/ServiceFactory';
import TaskFormPanel from '@/components/TaskFormPanel';
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog';
import { formatDate } from '@/utils/formatDate';

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'informative'> = {
  'Not Started': 'informative',
  'In Progress': 'warning',
  'Done': 'success',
};

const INDENT_PX = 24;

interface TaskRow {
  task: Task;
  level: number;
}

function buildTreeOrder(tasks: Task[]): TaskRow[] {
  const byParent = new Map<string | null, Task[]>();
  for (const task of tasks) {
    const key = task.parentTaskId ?? null;
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key)!.push(task);
  }
  for (const children of byParent.values()) {
    children.sort((a, b) => a.order - b.order);
  }
  const result: TaskRow[] = [];
  function traverse(parentId: string | null, level: number) {
    for (const task of byParent.get(parentId) ?? []) {
      result.push({ task, level });
      traverse(task.taskId, level + 1);
    }
  }
  traverse(null, 0);
  return result;
}

function getPredecessorNames(predecessorIds: string, nameMap: Map<string, string>): string {
  if (!predecessorIds) return '—';
  return predecessorIds
    .split(',')
    .map((id) => nameMap.get(id.trim()) ?? id.trim())
    .filter(Boolean)
    .join(', ');
}

const useStyles = makeStyles({
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalM,
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalM,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  actions: {
    display: 'flex',
    gap: tokens.spacingHorizontalXS,
  },
  nameCell: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingVerticalM,
    padding: `${tokens.spacingVerticalXXL} 0`,
    color: tokens.colorNeutralForeground3,
  },
  skeletonRow: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
    marginBottom: tokens.spacingVerticalS,
    alignItems: 'center',
  },
  tableWrapper: {
    '@media (max-width: 640px)': {
      display: 'none',
    },
  },
  cardsWrapper: {
    display: 'none',
    '@media (max-width: 640px)': {
      display: 'block',
    },
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: tokens.spacingVerticalM,
  },
  card: {
    padding: tokens.spacingVerticalM,
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: tokens.spacingVerticalS,
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  cardActions: {
    display: 'flex',
    gap: tokens.spacingHorizontalXS,
    marginTop: tokens.spacingVerticalS,
    flexWrap: 'wrap',
  },
});

interface Props {
  projectId: string;
}

const taskService = ServiceFactory.getTaskService();

const TaskGridTab = ({ projectId }: Props) => {
  const styles = useStyles();
  const { data, loading, error, refresh, createTask, updateTask, deleteTask } = useTasks(
    projectId,
    { page: 1, pageSize: 100 }
  );

  const [panelOpen, setPanelOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Task | null>(null);
  const [defaultParentId, setDefaultParentId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const allTasks = data?.items ?? [];
  const treeRows = useMemo(() => buildTreeOrder(allTasks), [allTasks]);

  const taskNameMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const t of allTasks) m.set(t.taskId, t.name);
    return m;
  }, [allTasks]);

  const handleMoveUp = async (task: Task) => {
    const siblings = allTasks
      .filter((t) => t.parentTaskId === task.parentTaskId)
      .sort((a, b) => a.order - b.order);
    const idx = siblings.findIndex((t) => t.taskId === task.taskId);
    if (idx <= 0) return;
    const above = siblings[idx - 1];
    await taskService.reorderTask({ taskId: task.taskId, newOrder: above.order });
    await taskService.reorderTask({ taskId: above.taskId, newOrder: task.order });
    refresh();
  };

  const handleMoveDown = async (task: Task) => {
    const siblings = allTasks
      .filter((t) => t.parentTaskId === task.parentTaskId)
      .sort((a, b) => a.order - b.order);
    const idx = siblings.findIndex((t) => t.taskId === task.taskId);
    if (idx < 0 || idx >= siblings.length - 1) return;
    const below = siblings[idx + 1];
    await taskService.reorderTask({ taskId: task.taskId, newOrder: below.order });
    await taskService.reorderTask({ taskId: below.taskId, newOrder: task.order });
    refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTask(deleteTarget.taskId);
      setDeleteError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Cannot delete task';
      setDeleteError(msg);
      throw err; // keep dialog open
    }
  };

  const handleSave = async (input: TaskCreateInput | TaskUpdateInput) => {
    if (editTarget) {
      await updateTask(input as TaskUpdateInput);
    } else {
      await createTask(input as TaskCreateInput);
    }
  };

  const openNew = () => {
    setEditTarget(null);
    setDefaultParentId(null);
    setPanelOpen(true);
  };

  const openSubtask = (parentId: string) => {
    setEditTarget(null);
    setDefaultParentId(parentId);
    setPanelOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditTarget(task);
    setPanelOpen(true);
  };

  const columns = useMemo<TableColumnDefinition<TaskRow>[]>(
    () => [
      createTableColumn<TaskRow>({
        columnId: 'name',
        renderHeaderCell: () => 'Task',
        renderCell: ({ task, level }) => (
          <div
            className={styles.nameCell}
            style={{ paddingLeft: `${level * INDENT_PX}px` }}
          >
            {level > 0 && (
              <TextBulletListTreeRegular
                style={{ color: tokens.colorNeutralForeground3, flexShrink: 0 }}
              />
            )}
            <Text weight={level === 0 ? 'semibold' : 'regular'}>{task.name}</Text>
          </div>
        ),
      }),
      createTableColumn<TaskRow>({
        columnId: 'status',
        renderHeaderCell: () => 'Status',
        renderCell: ({ task }) => (
          <Badge appearance="filled" color={STATUS_COLORS[task.status] ?? 'informative'}>
            {task.status}
          </Badge>
        ),
      }),
      createTableColumn<TaskRow>({
        columnId: 'startDate',
        renderHeaderCell: () => 'Start',
        renderCell: ({ task }) => <Text size={300}>{formatDate(task.startDate)}</Text>,
      }),
      createTableColumn<TaskRow>({
        columnId: 'endDate',
        renderHeaderCell: () => 'End',
        renderCell: ({ task }) => <Text size={300}>{formatDate(task.endDate)}</Text>,
      }),
      createTableColumn<TaskRow>({
        columnId: 'assignedTo',
        renderHeaderCell: () => 'Assigned',
        renderCell: ({ task }) => <Text size={300}>{task.assignedTo || '—'}</Text>,
      }),
      createTableColumn<TaskRow>({
        columnId: 'predecessors',
        renderHeaderCell: () => 'Predecessors',
        renderCell: ({ task }) => (
          <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
            {getPredecessorNames(task.predecessorIds, taskNameMap)}
          </Text>
        ),
      }),
      createTableColumn<TaskRow>({
        columnId: 'actions',
        renderHeaderCell: () => '',
        renderCell: ({ task }) => (
          <div className={styles.actions}>
            <Tooltip content="Move up" relationship="label">
              <Button
                appearance="subtle"
                icon={<ArrowUpRegular />}
                size="small"
                aria-label="Move up"
                onClick={() => handleMoveUp(task)}
              />
            </Tooltip>
            <Tooltip content="Move down" relationship="label">
              <Button
                appearance="subtle"
                icon={<ArrowDownRegular />}
                size="small"
                aria-label="Move down"
                onClick={() => handleMoveDown(task)}
              />
            </Tooltip>
            <Tooltip content="Add subtask" relationship="label">
              <Button
                appearance="subtle"
                icon={<AddRegular />}
                size="small"
                aria-label="Add subtask"
                onClick={() => openSubtask(task.taskId)}
              />
            </Tooltip>
            <Tooltip content="Edit" relationship="label">
              <Button
                appearance="subtle"
                icon={<EditRegular />}
                size="small"
                aria-label="Edit"
                onClick={() => openEdit(task)}
              />
            </Tooltip>
            <Tooltip content="Delete" relationship="label">
              <Button
                appearance="subtle"
                icon={<DeleteRegular />}
                size="small"
                aria-label="Delete"
                onClick={() => { setDeleteTarget(task); setDeleteError(null); }}
              />
            </Tooltip>
          </div>
        ),
      }),
    ],
    [taskNameMap, allTasks]
  );

  if (error) {
    return (
      <div className={styles.emptyState}>
        <Text style={{ color: tokens.colorStatusDangerForeground1 }}>{error}</Text>
      </div>
    );
  }

  const hasSubtasks = (taskId: string) => allTasks.some((t) => t.parentTaskId === taskId);

  return (
    <>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <Text size={400} weight="semibold">Tasks</Text>
          {data && (
            <Badge appearance="filled" color="informative">{data.totalCount}</Badge>
          )}
        </div>
        <Button appearance="primary" icon={<AddRegular />} onClick={openNew}>
          New Task
        </Button>
      </div>

      {loading && (
        <Skeleton>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.skeletonRow}>
              <SkeletonItem style={{ width: `${160 + i * 20}px`, height: '20px' }} />
              <SkeletonItem style={{ width: '80px', height: '20px' }} />
              <SkeletonItem style={{ width: '100px', height: '20px' }} />
              <SkeletonItem style={{ width: '100px', height: '20px' }} />
            </div>
          ))}
        </Skeleton>
      )}

      {!loading && treeRows.length === 0 && (
        <div className={styles.emptyState}>
          <TextBulletListTreeRegular fontSize={40} />
          <Text size={400}>No tasks yet</Text>
          <Button appearance="primary" icon={<AddRegular />} onClick={openNew}>
            Add first task
          </Button>
        </div>
      )}

      {!loading && treeRows.length > 0 && (
        <div className={styles.tableWrapper}>
          <DataGrid
            items={treeRows}
            columns={columns}
            getRowId={({ task }) => task.taskId}
            focusMode="composite"
            aria-label="Tasks table"
          >
            <DataGridHeader>
              <DataGridRow>
                {({ renderHeaderCell }) => (
                  <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
                )}
              </DataGridRow>
            </DataGridHeader>
            <DataGridBody<TaskRow>>
              {({ item, rowId }) => (
                <DataGridRow<TaskRow> key={rowId}>
                  {({ renderCell }) => <DataGridCell>{renderCell(item)}</DataGridCell>}
                </DataGridRow>
              )}
            </DataGridBody>
          </DataGrid>
        </div>
      )}

      {!loading && treeRows.length > 0 && (
        <div className={styles.cardsWrapper}>
          <div className={styles.cardGrid}>
            {treeRows.map(({ task, level }) => (
              <Card
                key={task.taskId}
                className={styles.card}
                style={{ marginLeft: `${level * 16}px` }}
              >
                <div className={styles.cardHeader}>
                  <Text weight="semibold" size={400}>{task.name}</Text>
                  <Badge appearance="filled" color={STATUS_COLORS[task.status] ?? 'informative'}>
                    {task.status}
                  </Badge>
                </div>
                <div className={styles.cardBody}>
                  <Text size={300}>{formatDate(task.startDate)} → {formatDate(task.endDate)}</Text>
                  {task.assignedTo && <Text size={300}>{task.assignedTo}</Text>}
                  {task.predecessorIds && (
                    <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                      Predecessors: {getPredecessorNames(task.predecessorIds, taskNameMap)}
                    </Text>
                  )}
                </div>
                <div className={styles.cardActions}>
                  <Button size="small" icon={<ArrowUpRegular />} onClick={() => handleMoveUp(task)}>Up</Button>
                  <Button size="small" icon={<ArrowDownRegular />} onClick={() => handleMoveDown(task)}>Down</Button>
                  <Button size="small" icon={<AddRegular />} onClick={() => openSubtask(task.taskId)}>Subtask</Button>
                  <Button size="small" icon={<EditRegular />} onClick={() => openEdit(task)}>Edit</Button>
                  <Button size="small" icon={<DeleteRegular />} onClick={() => { setDeleteTarget(task); setDeleteError(null); }}>Delete</Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <TaskFormPanel
        open={panelOpen}
        projectId={projectId}
        editTask={editTarget}
        defaultParentId={defaultParentId}
        allTasks={allTasks}
        onClose={() => { setPanelOpen(false); setEditTarget(null); setDefaultParentId(null); }}
        onSave={handleSave}
      />

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        title="Delete Task"
        message={
          deleteError ??
          `Delete "${deleteTarget?.name}"?${hasSubtasks(deleteTarget?.taskId ?? '') ? ' This task has subtasks — delete them first.' : ' This cannot be undone.'}`
        }
        onConfirm={handleDelete}
        onClose={() => { setDeleteTarget(null); setDeleteError(null); }}
      />
    </>
  );
};

export default TaskGridTab;
