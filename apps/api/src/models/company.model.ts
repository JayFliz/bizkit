import {Entity, model, property, hasMany} from '@loopback/repository';
import {Contact} from './contact.model';
import {Opportunity} from './opportunity.model';

@model({settings: {strict: false}})
export class Company extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @property({type: 'string', required: true})
  name: string;

  @property({type: 'string'})
  sector?: string;

  @property({type: 'string'})
  city?: string;

  @property({type: 'string'})
  website?: string;

  @property({type: 'string'})
  notes?: string;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  @hasMany(() => Contact, {keyTo: 'companyId'})
  contacts: Contact[];

  @hasMany(() => Opportunity, {keyTo: 'companyId'})
  opportunities: Opportunity[];

  constructor(data?: Partial<Company>) {
    super(data);
  }
}

export interface CompanyRelations {
  contacts?: Contact[];
  opportunities?: Opportunity[];
}

export type CompanyWithRelations = Company & CompanyRelations;
