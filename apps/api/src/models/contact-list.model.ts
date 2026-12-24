import {Entity, model, property, hasMany} from '@loopback/repository';
import {ContactListMember} from './contact-list-member.model';

@model({settings: {strict: false}})
export class ContactList extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @property({type: 'string', required: true})
  name: string;

  @property({type: 'string'})
  description?: string;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  @hasMany(() => ContactListMember, {keyTo: 'listId'})
  members: ContactListMember[];

  constructor(data?: Partial<ContactList>) {
    super(data);
  }
}

export type ContactListRelations = {members?: ContactListMember[]};
export type ContactListWithRelations = ContactList & ContactListRelations;
