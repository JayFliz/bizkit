import {Entity, model, property, belongsTo} from '@loopback/repository';
import {Contact} from './contact.model';
import {Company} from './company.model';
import {User} from './user.model';

@model({settings: {strict: false}})
export class Activity extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @belongsTo(() => Contact)
  contactId?: number;

  @belongsTo(() => Company)
  companyId?: number;

  @belongsTo(() => User)
  userId: number;

  @property({
    type: 'string',
    required: true,
    jsonSchema: {enum: ['email', 'call', 'meeting', 'note']},
  })
  type: string;

  @property({type: 'string', required: true})
  subject: string;

  @property({type: 'string'})
  body?: string;

  @property({type: 'string', required: true})
  date: string;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  constructor(data?: Partial<Activity>) {
    super(data);
  }
}

export interface ActivityRelations {
  contact?: Contact;
  company?: Company;
  user?: User;
}

export type ActivityWithRelations = Activity & ActivityRelations;
