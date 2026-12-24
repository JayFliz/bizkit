import {DefaultCrudRepository, BelongsToAccessor, HasManyRepositoryFactory, repository} from '@loopback/repository';
import {Contact, ContactRelations, Company, Activity} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject, Getter} from '@loopback/core';
import {CompanyRepository} from './company.repository';
import {ActivityRepository} from './activity.repository';

export class ContactRepository extends DefaultCrudRepository<Contact, typeof Contact.prototype.id, ContactRelations> {
  public readonly company: BelongsToAccessor<Company, typeof Contact.prototype.id>;
  public readonly activities: HasManyRepositoryFactory<Activity, typeof Contact.prototype.id>;

  constructor(
    @inject('datasources.memory') dataSource: MemoryDataSource,
    @repository.getter('CompanyRepository') companyRepoGetter: Getter<CompanyRepository>,
    @repository.getter('ActivityRepository') activityRepoGetter: Getter<ActivityRepository>,
  ) {
    super(Contact, dataSource);
    this.company = this.createBelongsToAccessorFor('company', companyRepoGetter);
    this.registerInclusionResolver('company', this.company.inclusionResolver);
    this.activities = this.createHasManyRepositoryFactoryFor('activities', activityRepoGetter);
    this.registerInclusionResolver('activities', this.activities.inclusionResolver);
  }
}
