import {Entity, model, property, belongsTo, hasMany} from '@loopback/repository';
import {Contact} from './contact.model';
import {Company} from './company.model';
import {User} from './user.model';
import {TicketComment} from './ticket-comment.model';
import {TicketActivity} from './ticket-activity.model';

@model({settings: {strict: false}})
export class Ticket extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @property({type: 'string', required: true, index: {unique: true}})
  ticketNumber: string;

  @property({type: 'string', required: true})
  subject: string;

  @property({type: 'string', required: true})
  body: string;

  @property({
    type: 'string',
    default: 'open',
    jsonSchema: {enum: ['open', 'in_progress', 'closed']},
  })
  status: string;

  @belongsTo(() => Contact)
  contactId?: number;

  @belongsTo(() => Company)
  companyId?: number;

  @belongsTo(() => User, {name: 'assignee'})
  assignedTo?: number;

  @belongsTo(() => User, {name: 'creator'})
  createdBy: number;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  @hasMany(() => TicketComment, {keyTo: 'ticketId'})
  comments: TicketComment[];

  @hasMany(() => TicketActivity, {keyTo: 'ticketId'})
  activityLog: TicketActivity[];

  constructor(data?: Partial<Ticket>) {
    super(data);
  }
}

export interface TicketRelations {
  contact?: Contact;
  company?: Company;
  assignee?: User;
  creator?: User;
  comments?: TicketComment[];
  activityLog?: TicketActivity[];
}

export type TicketWithRelations = Ticket & TicketRelations;
