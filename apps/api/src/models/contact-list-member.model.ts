import {Entity, model, property, belongsTo} from '@loopback/repository';
import {ContactList} from './contact-list.model';
import {Contact} from './contact.model';

@model({settings: {strict: false}})
export class ContactListMember extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @belongsTo(() => ContactList, {}, {name: 'listId'})
  listId: number;

  @belongsTo(() => Contact)
  contactId: number;

  constructor(data?: Partial<ContactListMember>) {
    super(data);
  }
}

export type ContactListMemberRelations = {list?: ContactList; contact?: Contact};
export type ContactListMemberWithRelations = ContactListMember & ContactListMemberRelations;
