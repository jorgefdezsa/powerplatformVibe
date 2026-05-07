import { v4 as uuidv4 } from 'uuid';
import { Project, ProjectCreateInput, ProjectUpdateInput, PagedResult, PaginationParams } from '@/types';
import { IProjectService } from '../interfaces/IProjectService';

const MOCK_PROJECTS: Project[] = [
  // Contoso Ltd. (c1)
  {
    projectId: 'p1',
    clientId: 'c1',
    name: 'Website Redesign',
    description: 'Redesign the corporate website with Fluent UI.',
    startDate: new Date('2025-01-10'),
    endDate: new Date('2025-06-30'),
    status: 'Active',
  },
  {
    projectId: 'p2',
    clientId: 'c1',
    name: 'CRM Migration',
    description: 'Migrate CRM data to Dynamics 365.',
    startDate: new Date('2025-03-01'),
    endDate: new Date('2025-09-30'),
    status: 'Active',
  },
  // Fabrikam Inc. (c2)
  {
    projectId: 'p3',
    clientId: 'c2',
    name: 'Mobile App',
    description: 'Power Apps mobile app for field technicians.',
    startDate: new Date('2024-11-01'),
    endDate: new Date('2025-05-31'),
    status: 'On Hold',
  },
  {
    projectId: 'p4',
    clientId: 'c2',
    name: 'Data Analytics Dashboard',
    description: 'Power BI dashboards for ops team.',
    startDate: new Date('2025-02-01'),
    endDate: new Date('2025-08-31'),
    status: 'Active',
  },
  // Northwind Traders (c3)
  {
    projectId: 'p5',
    clientId: 'c3',
    name: 'Inventory System',
    description: 'Automated inventory tracking with Power Automate.',
    startDate: new Date('2024-09-01'),
    endDate: new Date('2025-03-31'),
    status: 'Completed',
  },
  // Adventure Works (c4)
  {
    projectId: 'p6',
    clientId: 'c4',
    name: 'Employee Portal',
    description: 'Self-service HR portal on SharePoint.',
    startDate: new Date('2025-04-01'),
    endDate: new Date('2025-12-31'),
    status: 'Active',
  },
  // Tailspin Toys (c5)
  {
    projectId: 'p7',
    clientId: 'c5',
    name: 'E-Commerce Integration',
    description: 'Integrate online store with ERP.',
    startDate: new Date('2025-05-01'),
    endDate: new Date('2026-01-31'),
    status: 'Active',
  },
];

function delay(ms = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockProjectService implements IProjectService {
  private projects: Project[] = [...MOCK_PROJECTS];

  async getProjectsByClient(clientId: string, params: PaginationParams): Promise<PagedResult<Project>> {
    await delay();
    const filtered = this.projects.filter((p) => p.clientId === clientId);
    const { page, pageSize } = params;
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);
    console.log('[MockProjectService] getProjectsByClient', { clientId, page, pageSize, total: filtered.length });
    return { items, totalCount: filtered.length, page, pageSize };
  }

  async getProjectById(projectId: string): Promise<Project | null> {
    await delay();
    return this.projects.find((p) => p.projectId === projectId) ?? null;
  }

  async createProject(input: ProjectCreateInput): Promise<Project> {
    await delay();
    const project: Project = { ...input, projectId: uuidv4() };
    this.projects = [...this.projects, project];
    console.log('[MockProjectService] createProject', project);
    return project;
  }

  async updateProject(input: ProjectUpdateInput): Promise<Project> {
    await delay();
    this.projects = this.projects.map((p) => (p.projectId === input.projectId ? input : p));
    console.log('[MockProjectService] updateProject', input);
    return input;
  }

  async deleteProject(projectId: string): Promise<void> {
    await delay();
    this.projects = this.projects.filter((p) => p.projectId !== projectId);
    console.log('[MockProjectService] deleteProject', projectId);
  }
}
