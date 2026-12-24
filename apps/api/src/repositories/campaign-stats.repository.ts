import {DefaultCrudRepository} from '@loopback/repository';
import {CampaignStats, CampaignStatsRelations} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject} from '@loopback/core';

export class CampaignStatsRepository extends DefaultCrudRepository<CampaignStats, typeof CampaignStats.prototype.id, CampaignStatsRelations> {
  constructor(@inject('datasources.memory') dataSource: MemoryDataSource) {
    super(CampaignStats, dataSource);
  }
}
