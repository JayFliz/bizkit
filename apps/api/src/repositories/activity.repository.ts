import {DefaultCrudRepository, BelongsToAccessor, repository} from '@loopback/repository';
import {Activity, ActivityRelations, Contact, Company, User} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject, Getter} from '@loopback/core';
import {ContactRepository} from './contact.repository';
import {CompanyRepository} from './company.repository';
import {UserRepository} from './user.repository';

export class ActivityRepository extends DefaultCrudRepository<Activity, typeof Activity.prototype.id, ActivityRelations> {
  public readonly contact: BelongsToAccessor<Contact, typeof Activity.prototype.id>;
  public readonly company: BelongsToAccessor<Company, typeof Activity.prototype.id>;
  public readonly user: BelongsToAccessor<User, typeof Activity.prototype.id>;

  constructor(
    @inject('datasources.memory') dataSource: MemoryDataSource,
    @repository.getter('ContactRepository') contactRepoGetter: Getter<ContactRepository>,
    @repository.getter('CompanyRepository') companyRepoGetter: Getter<CompanyRepository>,
    @repository.getter('UserRepository') userRepoGetter: Getter<UserRepository>,
  ) {
    super(Activity, dataSource);
    this.contact = this.createBelongsToAccessorFor('contact', contactRepoGetter);
    this.registerInclusionResolver('contact', this.contact.inclusionResolver);
    this.company = this.createBelongsToAccessorFor('company', companyRepoGetter);
    this.registerInclusionResolver('company', this.company.inclusionResolver);
    this.user = this.createBelongsToAccessorFor('user', userRepoGetter);
    this.registerInclusionResolver('user', this.user.inclusionResolver);
  }
}
