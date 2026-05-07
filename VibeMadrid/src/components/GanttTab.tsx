import { useState, useMemo } from 'react';
import { Gantt, ViewMode } from 'gantt-task-react';
import { Task as GanttTask } from 'gantt-task-react';
import 'gantt-task-react/dist/index.css';
import {
  Button,
  Text,
  Skeleton,
  SkeletonItem,
  makeStyles,
  tokens,
  Select,
} from '@fluentui/react-components';
import { TextBulletListTreeRegular } from '@fluentui/react-icons';
import { useTasks } from '@/hooks/useTasks';
import { Task } from '@/types';
import { ServiceFactory } from '@/services/ServiceFactory';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    flexWrap: 'wrap',
  },
  ganttWrapper: {
    overflowX: 'auto',
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusMedium,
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
});

const STATUS_PROGRESS: Record<string, number> = {
  'Not Started': 0,
  'In Progress': 50,
  'Done': 100,
};

const taskService = ServiceFactory.getTaskService();

function toGanttTasks(tasks: Task[]): GanttTask[] {
  const childIds = new Set(tasks.filter((t) => t.parentTaskId).map((t) => t.taskId));
  const parentIds = new Set(tasks.filter((t) => t.parentTaskId).map((t) => t.parentTaskId!));

  return tasks.map((t) => {
    const isParent = parentIds.has(t.taskId);
    const start = t.startDate instanceof Date ? t.startDate : new Date(t.startDate);
    const end = t.endDate instanceof Date ? t.endDate : new Date(t.endDate);

    // gantt-task-react requires end > start; add 1 day if equal
    const safeEnd = end <= start ? new Date(start.getTime() + 86_400_000) : end;

    return {
      id: t.taskId,
      name: t.name,
      start,
      end: safeEnd,
      type: isParent ? 'project' : 'task',
      progress: STATUS_PROGRESS[t.status] ?? 0,
      project: t.parentTaskId ?? undefined,
      dependencies: t.predecessorIds
        ? t.predecessorIds.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      displayOrder: t.order,
    } as GanttTask;
  });
}

interface Props {
  projectId: string;
}

const VIEW_MODES: { label: string; value: ViewMode }[] = [
  { label: 'Day', value: ViewMode.Day },
  { label: 'Week', value: ViewMode.Week },
  { label: 'Month', value: ViewMode.Month },
];

const GanttTab = ({ projectId }: Props) => {
  const styles = useStyles();
  const { data, loading, error, refresh } = useTasks(projectId, { page: 1, pageSize: 100 });
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Week);
  const [ganttTasks, setGanttTasks] = useState<GanttTask[] | null>(null);

  const allTasks = data?.items ?? [];

  // Build gantt tasks from service data, but allow local optimistic updates for drag
  const displayTasks = useMemo(() => {
    if (ganttTasks !== null) return ganttTasks;
    return toGanttTasks(allTasks);
  }, [allTasks, ganttTasks]);

  const handleDateChange = async (task: GanttTask) => {
    const original = allTasks.find((t) => t.taskId === task.id);
    if (!original) return;
    try {
      await taskService.updateTask({
        ...original,
        startDate: task.start,
        endDate: task.end,
      });
      // Optimistic update to avoid flicker
      setGanttTasks((prev) => {
        const base = prev ?? toGanttTasks(allTasks);
        return base.map((t) => (t.id === task.id ? task : t));
      });
      refresh();
    } catch {
      // revert optimistic update on error
      setGanttTasks(null);
    }
  };

  const handleExpanderClick = (task: GanttTask) => {
    setGanttTasks((prev) => {
      const base = prev ?? toGanttTasks(allTasks);
      return base.map((t) =>
        t.id === task.id ? { ...t, hideChildren: !t.hideChildren } : t
      );
    });
  };

  // Reset local gantt state when underlying data reloads
  const prevCount = useMemo(() => allTasks.length, [allTasks]);

  if (error) {
    return (
      <div className={styles.emptyState}>
        <Text style={{ color: tokens.colorStatusDangerForeground1 }}>{error}</Text>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <div className={styles.toolbar}>
        <Text weight="semibold">View:</Text>
        <Select
          value={viewMode}
          onChange={(_, d) => setViewMode(d.value as ViewMode)}
          style={{ width: '120px' }}
        >
          {VIEW_MODES.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </Select>
        <Button appearance="subtle" onClick={() => { setGanttTasks(null); refresh(); }}>
          Refresh
        </Button>
      </div>

      {loading && (
        <Skeleton>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.skeletonRow}>
              <SkeletonItem style={{ width: `${140 + i * 20}px`, height: '24px' }} />
              <SkeletonItem style={{ width: '400px', height: '24px' }} />
            </div>
          ))}
        </Skeleton>
      )}

      {!loading && displayTasks.length === 0 && (
        <div className={styles.emptyState}>
          <TextBulletListTreeRegular fontSize={40} />
          <Text size={400}>No tasks to display in Gantt</Text>
          <Text size={300}>Add tasks in the Grid tab first</Text>
        </div>
      )}

      {!loading && displayTasks.length > 0 && (
        <div className={styles.ganttWrapper}>
          <Gantt
            tasks={displayTasks}
            viewMode={viewMode}
            onDateChange={handleDateChange}
            onExpanderClick={handleExpanderClick}
            listCellWidth="200px"
            ganttHeight={400}
            locale="en-GB"
          />
        </div>
      )}
    </div>
  );
};

export default GanttTab;
