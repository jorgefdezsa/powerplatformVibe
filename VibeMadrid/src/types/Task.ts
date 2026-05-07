export type TaskStatus = 'Not Started' | 'In Progress' | 'Done';

export interface Task {
  taskId: string;
  projectId: string;
  parentTaskId: string | null;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  status: TaskStatus;
  order: number;
  /** Denormalized comma-separated list of predecessor TaskIds */
  predecessorIds: string;
  assignedTo: string;
}

export type TaskCreateInput = Omit<Task, 'taskId'>;
export type TaskUpdateInput = Task;

export interface ReorderTaskInput {
  taskId: string;
  newOrder: number;
}
