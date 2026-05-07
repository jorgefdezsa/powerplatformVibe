import { IClientService } from './interfaces/IClientService';
import { IProjectService } from './interfaces/IProjectService';
import { ITaskService } from './interfaces/ITaskService';
import { MockClientService } from './mock/MockClientService';
import { MockProjectService } from './mock/MockProjectService';
import { MockTaskService } from './mock/MockTaskService';

const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

let clientService: IClientService;
let projectService: IProjectService;
let taskService: ITaskService;

if (useMock) {
  clientService = new MockClientService();
  projectService = new MockProjectService();
  taskService = new MockTaskService();
} else {
  // Real service implementations will be wired here in Phase 7
  throw new Error('Real services not yet implemented. Set VITE_USE_MOCK=true.');
}

export const ServiceFactory = {
  getClientService: (): IClientService => clientService,
  getProjectService: (): IProjectService => projectService,
  getTaskService: (): ITaskService => taskService,
};
