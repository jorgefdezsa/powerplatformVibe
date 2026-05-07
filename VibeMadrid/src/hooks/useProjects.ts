import { useState, useEffect, useCallback } from 'react';
import { Project, ProjectCreateInput, ProjectUpdateInput, PaginationParams, PagedResult } from '@/types';
import { ServiceFactory } from '@/services/ServiceFactory';

const service = ServiceFactory.getProjectService();

export function useProjects(clientId: string | undefined, params: PaginationParams) {
  const [data, setData] = useState<PagedResult<Project> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!clientId) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const result = await service.getProjectsByClient(clientId, params);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [clientId, params.page, params.pageSize]);

  useEffect(() => { load(); }, [load]);

  const createProject = async (input: ProjectCreateInput): Promise<Project> => {
    const project = await service.createProject(input);
    await load();
    return project;
  };

  const updateProject = async (input: ProjectUpdateInput): Promise<Project> => {
    const project = await service.updateProject(input);
    await load();
    return project;
  };

  const deleteProject = async (projectId: string): Promise<void> => {
    await service.deleteProject(projectId);
    await load();
  };

  return { data, loading, error, refresh: load, createProject, updateProject, deleteProject };
}

export function useProject(projectId: string | undefined) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) { setLoading(false); return; }
    setLoading(true);
    service.getProjectById(projectId)
      .then(setProject)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load project'))
      .finally(() => setLoading(false));
  }, [projectId]);

  return { project, loading, error };
}
