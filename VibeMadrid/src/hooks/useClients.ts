import { useState, useEffect, useCallback } from 'react';
import { Client, ClientCreateInput, ClientUpdateInput, PaginationParams, PagedResult } from '@/types';
import { ServiceFactory } from '@/services/ServiceFactory';

const service = ServiceFactory.getClientService();

export function useClients(params: PaginationParams) {
  const [data, setData] = useState<PagedResult<Client> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await service.getClients(params);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load clients');
    } finally {
      setLoading(false);
    }
  }, [params.page, params.pageSize]);

  useEffect(() => { load(); }, [load]);

  const createClient = async (input: ClientCreateInput): Promise<Client> => {
    const client = await service.createClient(input);
    await load();
    return client;
  };

  const updateClient = async (input: ClientUpdateInput): Promise<Client> => {
    const client = await service.updateClient(input);
    await load();
    return client;
  };

  const deleteClient = async (clientId: string): Promise<void> => {
    await service.deleteClient(clientId);
    await load();
  };

  return { data, loading, error, refresh: load, createClient, updateClient, deleteClient };
}

export function useClient(clientId: string | undefined) {
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clientId) { setLoading(false); return; }
    setLoading(true);
    service.getClientById(clientId)
      .then(setClient)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load client'))
      .finally(() => setLoading(false));
  }, [clientId]);

  return { client, loading, error };
}
