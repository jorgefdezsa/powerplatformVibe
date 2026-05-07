import { Project, ProjectCreateInput, ProjectUpdateInput, PagedResult, PaginationParams } from '@/types';

export interface IProjectService {
  getProjectsByClient(clientId: string, params: PaginationParams): Promise<PagedResult<Project>>;
  getProjectById(projectId: string): Promise<Project | null>;
  createProject(input: ProjectCreateInput): Promise<Project>;
  updateProject(input: ProjectUpdateInput): Promise<Project>;
  deleteProject(projectId: string): Promise<void>;
}
