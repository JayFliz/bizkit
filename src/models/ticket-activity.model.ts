import {Entity, model, property, belongsTo} from '@loopback/repository';
import {Ticket} from './ticket.model';
import {User} from './user.model';

@model({settings: {strict: false}})
export class TicketActivity extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @belongsTo(() => Ticket)
  ticketId: number;

  @belongsTo(() => User, {name: 'actor'})
  actorId: number;

  @property({type: 'string', required: true})
  action: string;

  @property({type: 'string'})
  oldValue?: string;

  @property({type: 'string'})
  newValue?: string;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  constructor(data?: Partial<TicketActivity>) {
    super(data);
  }
}

export type TicketActivityRelations = {ticket?: Ticket; actor?: User};
export type TicketActivityWithRelations = TicketActivity & TicketActivityRelations;
