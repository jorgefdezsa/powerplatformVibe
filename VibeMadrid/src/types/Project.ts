export type ProjectStatus = 'Active' | 'On Hold' | 'Completed';

export interface Project {
  projectId: string;
  clientId: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  status: ProjectStatus;
}

export type ProjectCreateInput = Omit<Project, 'projectId'>;
export type ProjectUpdateInput = Project;
