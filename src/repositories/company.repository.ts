import {DefaultCrudRepository, HasManyRepositoryFactory, repository} from '@loopback/repository';
import {Company, CompanyRelations, Contact, Opportunity} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject, Getter} from '@loopback/core';
import {ContactRepository} from './contact.repository';
import {OpportunityRepository} from './opportunity.repository';

export class CompanyRepository extends DefaultCrudRepository<Company, typeof Company.prototype.id, CompanyRelations> {
  public readonly contacts: HasManyRepositoryFactory<Contact, typeof Company.prototype.id>;
  public readonly opportunities: HasManyRepositoryFactory<Opportunity, typeof Company.prototype.id>;

  constructor(
    @inject('datasources.memory') dataSource: MemoryDataSource,
    @repository.getter('ContactRepository') contactRepoGetter: Getter<ContactRepository>,
    @repository.getter('OpportunityRepository') opportunityRepoGetter: Getter<OpportunityRepository>,
  ) {
    super(Company, dataSource);
    this.contacts = this.createHasManyRepositoryFactoryFor('contacts', contactRepoGetter);
    this.registerInclusionResolver('contacts', this.contacts.inclusionResolver);
    this.opportunities = this.createHasManyRepositoryFactoryFor('opportunities', opportunityRepoGetter);
    this.registerInclusionResolver('opportunities', this.opportunities.inclusionResolver);
  }
}
