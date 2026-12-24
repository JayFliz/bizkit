import {DefaultCrudRepository, HasManyRepositoryFactory, repository} from '@loopback/repository';
import {User, UserRelations, Activity, Opportunity} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject, Getter} from '@loopback/core';
import {ActivityRepository} from './activity.repository';
import {OpportunityRepository} from './opportunity.repository';

export class UserRepository extends DefaultCrudRepository<User, typeof User.prototype.id, UserRelations> {
  public readonly activities: HasManyRepositoryFactory<Activity, typeof User.prototype.id>;
  public readonly opportunities: HasManyRepositoryFactory<Opportunity, typeof User.prototype.id>;

  constructor(
    @inject('datasources.memory') dataSource: MemoryDataSource,
    @repository.getter('ActivityRepository') activityRepoGetter: Getter<ActivityRepository>,
    @repository.getter('OpportunityRepository') opportunityRepoGetter: Getter<OpportunityRepository>,
  ) {
    super(User, dataSource);
    this.activities = this.createHasManyRepositoryFactoryFor('activities', activityRepoGetter);
    this.registerInclusionResolver('activities', this.activities.inclusionResolver);
    this.opportunities = this.createHasManyRepositoryFactoryFor('opportunities', opportunityRepoGetter);
    this.registerInclusionResolver('opportunities', this.opportunities.inclusionResolver);
  }
}
