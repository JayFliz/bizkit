import {DefaultCrudRepository} from '@loopback/repository';
import {ContactListMember, ContactListMemberRelations} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject} from '@loopback/core';

export class ContactListMemberRepository extends DefaultCrudRepository<ContactListMember, typeof ContactListMember.prototype.id, ContactListMemberRelations> {
  constructor(@inject('datasources.memory') dataSource: MemoryDataSource) {
    super(ContactListMember, dataSource);
  }
}
