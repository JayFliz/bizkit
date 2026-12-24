import {DefaultCrudRepository, BelongsToAccessor, repository} from '@loopback/repository';
import {Opportunity, OpportunityRelations, Company, Contact, User} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject, Getter} from '@loopback/core';
import {CompanyRepository} from './company.repository';
import {ContactRepository} from './contact.repository';
import {UserRepository} from './user.repository';

export class OpportunityRepository extends DefaultCrudRepository<Opportunity, typeof Opportunity.prototype.id, OpportunityRelations> {
  public readonly company: BelongsToAccessor<Company, typeof Opportunity.prototype.id>;
  public readonly contact: BelongsToAccessor<Contact, typeof Opportunity.prototype.id>;
  public readonly owner: BelongsToAccessor<User, typeof Opportunity.prototype.id>;

  constructor(
    @inject('datasources.memory') dataSource: MemoryDataSource,
    @repository.getter('CompanyRepository') companyRepoGetter: Getter<CompanyRepository>,
    @repository.getter('ContactRepository') contactRepoGetter: Getter<ContactRepository>,
    @repository.getter('UserRepository') userRepoGetter: Getter<UserRepository>,
  ) {
    super(Opportunity, dataSource);
    this.company = this.createBelongsToAccessorFor('company', companyRepoGetter);
    this.registerInclusionResolver('company', this.company.inclusionResolver);
    this.contact = this.createBelongsToAccessorFor('contact', contactRepoGetter);
    this.registerInclusionResolver('contact', this.contact.inclusionResolver);
    this.owner = this.createBelongsToAccessorFor('owner', userRepoGetter);
    this.registerInclusionResolver('owner', this.owner.inclusionResolver);
  }
}
