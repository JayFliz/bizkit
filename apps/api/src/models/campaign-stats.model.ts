import {Entity, model, property, belongsTo} from '@loopback/repository';
import {Campaign} from './campaign.model';

@model({settings: {strict: false}})
export class CampaignStats extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @belongsTo(() => Campaign)
  campaignId: number;

  @property({type: 'number', default: 0})
  sent: number;

  @property({type: 'number', default: 0})
  delivered: number;

  @property({type: 'number', default: 0})
  opened: number;

  @property({type: 'number', default: 0})
  clicked: number;

  @property({type: 'number', default: 0})
  bounced: number;

  constructor(data?: Partial<CampaignStats>) {
    super(data);
  }
}

export type CampaignStatsRelations = {campaign?: Campaign};
export type CampaignStatsWithRelations = CampaignStats & CampaignStatsRelations;
