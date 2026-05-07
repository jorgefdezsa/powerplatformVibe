export interface Client {
  clientId: string;
  name: string;
  contactEmail: string;
  phone: string;
  createdDate: Date;
}

export type ClientCreateInput = Omit<Client, 'clientId' | 'createdDate'>;
export type ClientUpdateInput = Omit<Client, 'createdDate'>;
