import { v4 as uuidv4 } from 'uuid';
import { Client, ClientCreateInput, ClientUpdateInput, PagedResult, PaginationParams } from '@/types';
import { IClientService } from '../interfaces/IClientService';

const MOCK_CLIENTS: Client[] = [
  {
    clientId: 'c1',
    name: 'Contoso Ltd.',
    contactEmail: 'contact@contoso.com',
    phone: '+34 91 000 0001',
    createdDate: new Date('2024-01-15'),
  },
  {
    clientId: 'c2',
    name: 'Fabrikam Inc.',
    contactEmail: 'hello@fabrikam.com',
    phone: '+34 93 000 0002',
    createdDate: new Date('2024-03-20'),
  },
  {
    clientId: 'c3',
    name: 'Northwind Traders',
    contactEmail: 'info@northwind.com',
    phone: '+34 95 000 0003',
    createdDate: new Date('2024-06-01'),
  },
  {
    clientId: 'c4',
    name: 'Adventure Works',
    contactEmail: 'ops@adventureworks.com',
    phone: '+34 96 000 0004',
    createdDate: new Date('2025-01-10'),
  },
  {
    clientId: 'c5',
    name: 'Tailspin Toys',
    contactEmail: 'support@tailspin.com',
    phone: '+34 98 000 0005',
    createdDate: new Date('2025-04-05'),
  },
];

function delay(ms = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockClientService implements IClientService {
  private clients: Client[] = [...MOCK_CLIENTS];

  async getClients(params: PaginationParams): Promise<PagedResult<Client>> {
    await delay();
    const { page, pageSize } = params;
    const start = (page - 1) * pageSize;
    const items = this.clients.slice(start, start + pageSize);
    console.log('[MockClientService] getClients', { page, pageSize, total: this.clients.length });
    return { items, totalCount: this.clients.length, page, pageSize };
  }

  async getClientById(clientId: string): Promise<Client | null> {
    await delay();
    return this.clients.find((c) => c.clientId === clientId) ?? null;
  }

  async createClient(input: ClientCreateInput): Promise<Client> {
    await delay();
    const client: Client = { ...input, clientId: uuidv4(), createdDate: new Date() };
    this.clients = [...this.clients, client];
    console.log('[MockClientService] createClient', client);
    return client;
  }

  async updateClient(input: ClientUpdateInput): Promise<Client> {
    await delay();
    const updated: Client = { ...input, createdDate: this.clients.find((c) => c.clientId === input.clientId)?.createdDate ?? new Date() };
    this.clients = this.clients.map((c) => (c.clientId === input.clientId ? updated : c));
    console.log('[MockClientService] updateClient', updated);
    return updated;
  }

  async deleteClient(clientId: string): Promise<void> {
    await delay();
    this.clients = this.clients.filter((c) => c.clientId !== clientId);
    console.log('[MockClientService] deleteClient', clientId);
  }
}
