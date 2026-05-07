import { Client, ClientCreateInput, ClientUpdateInput, PagedResult, PaginationParams } from '@/types';

export interface IClientService {
  getClients(params: PaginationParams): Promise<PagedResult<Client>>;
  getClientById(clientId: string): Promise<Client | null>;
  createClient(input: ClientCreateInput): Promise<Client>;
  updateClient(input: ClientUpdateInput): Promise<Client>;
  deleteClient(clientId: string): Promise<void>;
}
