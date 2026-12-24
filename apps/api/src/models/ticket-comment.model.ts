import {Entity, model, property, belongsTo} from '@loopback/repository';
import {Ticket} from './ticket.model';
import {User} from './user.model';

@model({settings: {strict: false}})
export class TicketComment extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @belongsTo(() => Ticket)
  ticketId: number;

  @belongsTo(() => User, {name: 'author'})
  authorId: number;

  @property({type: 'string', required: true})
  body: string;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  constructor(data?: Partial<TicketComment>) {
    super(data);
  }
}

export type TicketCommentRelations = {ticket?: Ticket; author?: User};
export type TicketCommentWithRelations = TicketComment & TicketCommentRelations;
