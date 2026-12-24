import {Entity, model, property, belongsTo, hasMany} from '@loopback/repository';
import {Company} from './company.model';
import {Activity} from './activity.model';

@model({settings: {strict: false}})
export class Contact extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @belongsTo(() => Company)
  companyId?: number;

  @property({type: 'string', required: true})
  firstName: string;

  @property({type: 'string', required: true})
  lastName: string;

  @property({type: 'string'})
  email?: string;

  @property({type: 'string'})
  phone?: string;

  @property({type: 'string'})
  title?: string;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  @hasMany(() => Activity, {keyTo: 'contactId'})
  activities: Activity[];

  constructor(data?: Partial<Contact>) {
    super(data);
  }
}

export interface ContactRelations {
  company?: Company;
  activities?: Activity[];
}

export type ContactWithRelations = Contact & ContactRelations;
