import { useState, useEffect, useCallback } from 'react';
import { Task, TaskCreateInput, TaskUpdateInput, ReorderTaskInput, PaginationParams, PagedResult } from '@/types';
import { ServiceFactory } from '@/services/ServiceFactory';

const service = ServiceFactory.getTaskService();

export function useTasks(projectId: string | undefined, params: PaginationParams) {
  const [data, setData] = useState<PagedResult<Task> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!projectId) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const result = await service.getTasksByProject(projectId, params);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [projectId, params.page, params.pageSize]);

  useEffect(() => { load(); }, [load]);

  const createTask = async (input: TaskCreateInput): Promise<Task> => {
    const task = await service.createTask(input);
    await load();
    return task;
  };

  const updateTask = async (input: TaskUpdateInput): Promise<Task> => {
    const task = await service.updateTask(input);
    await load();
    return task;
  };

  const deleteTask = async (taskId: string): Promise<void> => {
    await service.deleteTask(taskId);
    await load();
  };

  const reorderTask = async (input: ReorderTaskInput): Promise<void> => {
    await service.reorderTask(input);
    await load();
  };

  return { data, loading, error, refresh: load, createTask, updateTask, deleteTask, reorderTask };
}
