import {Entity, model, property, hasMany} from '@loopback/repository';
import {Activity} from './activity.model';
import {Opportunity} from './opportunity.model';

@model({settings: {strict: false}})
export class User extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @property({type: 'string', required: true, index: {unique: true}})
  email: string;

  @property({type: 'string', required: true})
  name: string;

  @property({type: 'string', required: true})
  passwordHash: string;

  @property({
    type: 'string',
    default: 'staff',
    jsonSchema: {enum: ['admin', 'staff']},
  })
  role: string;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  @hasMany(() => Activity, {keyTo: 'userId'})
  activities: Activity[];

  @hasMany(() => Opportunity, {keyTo: 'ownerId'})
  opportunities: Opportunity[];

  constructor(data?: Partial<User>) {
    super(data);
  }
}

export interface UserRelations {
  activities?: Activity[];
  opportunities?: Opportunity[];
}

export type UserWithRelations = User & UserRelations;
