import {Entity, model, property, belongsTo} from '@loopback/repository';
import {Company} from './company.model';
import {Contact} from './contact.model';
import {User} from './user.model';

@model({settings: {strict: false}})
export class Opportunity extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @belongsTo(() => Company)
  companyId?: number;

  @belongsTo(() => Contact)
  contactId?: number;

  @belongsTo(() => User, {name: 'owner'})
  ownerId?: number;

  @property({type: 'string', required: true})
  name: string;

  @property({
    type: 'string',
    default: 'identified',
    jsonSchema: {
      enum: ['identified', 'qualified', 'proposal', 'negotiation', 'won', 'lost'],
    },
  })
  stage: string;

  @property({type: 'number', default: 0})
  value: number;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  constructor(data?: Partial<Opportunity>) {
    super(data);
  }
}

export interface OpportunityRelations {
  company?: Company;
  contact?: Contact;
  owner?: User;
}

export type OpportunityWithRelations = Opportunity & OpportunityRelations;
