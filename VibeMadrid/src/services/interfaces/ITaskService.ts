import { Task, TaskCreateInput, TaskUpdateInput, ReorderTaskInput, PagedResult, PaginationParams } from '@/types';

export interface ITaskService {
  getTasksByProject(projectId: string, params: PaginationParams): Promise<PagedResult<Task>>;
  getTaskById(taskId: string): Promise<Task | null>;
  createTask(input: TaskCreateInput): Promise<Task>;
  updateTask(input: TaskUpdateInput): Promise<Task>;
  deleteTask(taskId: string): Promise<void>;
  reorderTask(input: ReorderTaskInput): Promise<void>;
}
