import {DefaultCrudRepository, BelongsToAccessor, HasOneRepositoryFactory, repository} from '@loopback/repository';
import {Campaign, CampaignRelations, EmailTemplate, ContactList, CampaignStats} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject, Getter} from '@loopback/core';
import {EmailTemplateRepository} from './email-template.repository';
import {ContactListRepository} from './contact-list.repository';
import {CampaignStatsRepository} from './campaign-stats.repository';

export class CampaignRepository extends DefaultCrudRepository<Campaign, typeof Campaign.prototype.id, CampaignRelations> {
  public readonly template: BelongsToAccessor<EmailTemplate, typeof Campaign.prototype.id>;
  public readonly list: BelongsToAccessor<ContactList, typeof Campaign.prototype.id>;
  public readonly stats: HasOneRepositoryFactory<CampaignStats, typeof Campaign.prototype.id>;

  constructor(
    @inject('datasources.memory') dataSource: MemoryDataSource,
    @repository.getter('EmailTemplateRepository') templateRepoGetter: Getter<EmailTemplateRepository>,
    @repository.getter('ContactListRepository') listRepoGetter: Getter<ContactListRepository>,
    @repository.getter('CampaignStatsRepository') statsRepoGetter: Getter<CampaignStatsRepository>,
  ) {
    super(Campaign, dataSource);
    this.template = this.createBelongsToAccessorFor('template', templateRepoGetter);
    this.registerInclusionResolver('template', this.template.inclusionResolver);
    this.list = this.createBelongsToAccessorFor('list', listRepoGetter);
    this.registerInclusionResolver('list', this.list.inclusionResolver);
    this.stats = this.createHasOneRepositoryFactoryFor('stats', statsRepoGetter);
    this.registerInclusionResolver('stats', this.stats.inclusionResolver);
  }
}
