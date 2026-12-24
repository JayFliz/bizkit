import {DefaultCrudRepository, HasManyRepositoryFactory, repository} from '@loopback/repository';
import {ContactList, ContactListRelations, ContactListMember} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject, Getter} from '@loopback/core';
import {ContactListMemberRepository} from './contact-list-member.repository';

export class ContactListRepository extends DefaultCrudRepository<ContactList, typeof ContactList.prototype.id, ContactListRelations> {
  public readonly members: HasManyRepositoryFactory<ContactListMember, typeof ContactList.prototype.id>;

  constructor(
    @inject('datasources.memory') dataSource: MemoryDataSource,
    @repository.getter('ContactListMemberRepository') memberRepoGetter: Getter<ContactListMemberRepository>,
  ) {
    super(ContactList, dataSource);
    this.members = this.createHasManyRepositoryFactoryFor('members', memberRepoGetter);
    this.registerInclusionResolver('members', this.members.inclusionResolver);
  }
}
