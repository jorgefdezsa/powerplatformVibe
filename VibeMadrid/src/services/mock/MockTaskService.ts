import { v4 as uuidv4 } from 'uuid';
import { Task, TaskCreateInput, TaskUpdateInput, ReorderTaskInput, PagedResult, PaginationParams } from '@/types';
import { ITaskService } from '../interfaces/ITaskService';

const MOCK_TASKS: Task[] = [
  // --- Website Redesign (p1) ---
  {
    taskId: 't1', projectId: 'p1', parentTaskId: null,
    name: 'Discovery & Planning', description: 'Gather requirements and define scope.',
    startDate: new Date('2025-01-10'), endDate: new Date('2025-01-24'),
    status: 'Done', order: 1, predecessorIds: '', assignedTo: 'Ana García',
  },
  {
    taskId: 't2', projectId: 'p1', parentTaskId: null,
    name: 'Design', description: 'Create wireframes and visual designs.',
    startDate: new Date('2025-01-27'), endDate: new Date('2025-02-21'),
    status: 'Done', order: 2, predecessorIds: 't1', assignedTo: 'Luis Martínez',
  },
  {
    taskId: 't3', projectId: 'p1', parentTaskId: 't2',
    name: 'Wireframes', description: 'Low-fidelity wireframes for all pages.',
    startDate: new Date('2025-01-27'), endDate: new Date('2025-02-07'),
    status: 'Done', order: 3, predecessorIds: 't1', assignedTo: 'Luis Martínez',
  },
  {
    taskId: 't4', projectId: 'p1', parentTaskId: 't2',
    name: 'Visual Design', description: 'High-fidelity mockups.',
    startDate: new Date('2025-02-10'), endDate: new Date('2025-02-21'),
    status: 'Done', order: 4, predecessorIds: 't3', assignedTo: 'Luis Martínez',
  },
  {
    taskId: 't5', projectId: 'p1', parentTaskId: null,
    name: 'Frontend Development', description: 'React + Fluent UI implementation.',
    startDate: new Date('2025-02-24'), endDate: new Date('2025-05-30'),
    status: 'In Progress', order: 5, predecessorIds: 't2', assignedTo: 'Carlos Ruiz',
  },
  {
    taskId: 't6', projectId: 'p1', parentTaskId: 't5',
    name: 'Component Library', description: 'Reusable Fluent UI components.',
    startDate: new Date('2025-02-24'), endDate: new Date('2025-03-21'),
    status: 'Done', order: 6, predecessorIds: 't4', assignedTo: 'Carlos Ruiz',
  },
  {
    taskId: 't7', projectId: 'p1', parentTaskId: 't5',
    name: 'Page Implementation', description: 'Build all pages.',
    startDate: new Date('2025-03-24'), endDate: new Date('2025-05-16'),
    status: 'In Progress', order: 7, predecessorIds: 't6', assignedTo: 'Carlos Ruiz',
  },
  {
    taskId: 't8', projectId: 'p1', parentTaskId: null,
    name: 'UAT & Launch', description: 'User acceptance testing and go-live.',
    startDate: new Date('2025-06-02'), endDate: new Date('2025-06-30'),
    status: 'Not Started', order: 8, predecessorIds: 't5', assignedTo: 'Ana García',
  },
  // --- CRM Migration (p2) ---
  {
    taskId: 't9', projectId: 'p2', parentTaskId: null,
    name: 'Data Audit', description: 'Audit existing CRM data quality.',
    startDate: new Date('2025-03-01'), endDate: new Date('2025-03-28'),
    status: 'Done', order: 1, predecessorIds: '', assignedTo: 'Sofía López',
  },
  {
    taskId: 't10', projectId: 'p2', parentTaskId: null,
    name: 'Data Mapping', description: 'Map source fields to Dynamics 365 schema.',
    startDate: new Date('2025-03-31'), endDate: new Date('2025-04-25'),
    status: 'In Progress', order: 2, predecessorIds: 't9', assignedTo: 'Sofía López',
  },
  {
    taskId: 't11', projectId: 'p2', parentTaskId: null,
    name: 'Migration Scripts', description: 'Write and test ETL scripts.',
    startDate: new Date('2025-04-28'), endDate: new Date('2025-07-25'),
    status: 'Not Started', order: 3, predecessorIds: 't10', assignedTo: 'Miguel Torres',
  },
  {
    taskId: 't12', projectId: 'p2', parentTaskId: null,
    name: 'Go-Live & Validation', description: 'Execute migration and validate.',
    startDate: new Date('2025-07-28'), endDate: new Date('2025-09-30'),
    status: 'Not Started', order: 4, predecessorIds: 't11', assignedTo: 'Sofía López',
  },
  // --- Mobile App (p3) ---
  {
    taskId: 't13', projectId: 'p3', parentTaskId: null,
    name: 'Requirements', description: 'Define mobile app requirements.',
    startDate: new Date('2024-11-01'), endDate: new Date('2024-11-22'),
    status: 'Done', order: 1, predecessorIds: '', assignedTo: 'David Fernández',
  },
  {
    taskId: 't14', projectId: 'p3', parentTaskId: null,
    name: 'Prototype', description: 'Power Apps prototype.',
    startDate: new Date('2024-11-25'), endDate: new Date('2025-01-17'),
    status: 'Done', order: 2, predecessorIds: 't13', assignedTo: 'David Fernández',
  },
  {
    taskId: 't15', projectId: 'p3', parentTaskId: null,
    name: 'Development', description: 'Full app development (on hold).',
    startDate: new Date('2025-01-20'), endDate: new Date('2025-05-31'),
    status: 'Not Started', order: 3, predecessorIds: 't14', assignedTo: 'David Fernández',
  },
];

function delay(ms = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockTaskService implements ITaskService {
  private tasks: Task[] = [...MOCK_TASKS];

  async getTasksByProject(projectId: string, params: PaginationParams): Promise<PagedResult<Task>> {
    await delay();
    const filtered = this.tasks
      .filter((t) => t.projectId === projectId)
      .sort((a, b) => a.order - b.order);
    const { page, pageSize } = params;
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);
    console.log('[MockTaskService] getTasksByProject', { projectId, page, pageSize, total: filtered.length });
    return { items, totalCount: filtered.length, page, pageSize };
  }

  async getTaskById(taskId: string): Promise<Task | null> {
    await delay();
    return this.tasks.find((t) => t.taskId === taskId) ?? null;
  }

  async createTask(input: TaskCreateInput): Promise<Task> {
    await delay();
    const task: Task = { ...input, taskId: uuidv4() };
    this.tasks = [...this.tasks, task];
    console.log('[MockTaskService] createTask', task);
    return task;
  }

  async updateTask(input: TaskUpdateInput): Promise<Task> {
    await delay();
    this.tasks = this.tasks.map((t) => (t.taskId === input.taskId ? input : t));
    console.log('[MockTaskService] updateTask', input);
    return input;
  }

  async deleteTask(taskId: string): Promise<void> {
    await delay();
    const hasChildren = this.tasks.some((t) => t.parentTaskId === taskId);
    if (hasChildren) {
      throw new Error('Cannot delete a task that has subtasks. Please remove subtasks first.');
    }
    this.tasks = this.tasks.filter((t) => t.taskId !== taskId);
    console.log('[MockTaskService] deleteTask', taskId);
  }

  async reorderTask(input: ReorderTaskInput): Promise<void> {
    await delay();
    this.tasks = this.tasks.map((t) =>
      t.taskId === input.taskId ? { ...t, order: input.newOrder } : t
    );
    console.log('[MockTaskService] reorderTask', input);
  }
}
