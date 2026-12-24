import {Entity, model, property, belongsTo, hasOne} from '@loopback/repository';
import {EmailTemplate} from './email-template.model';
import {ContactList} from './contact-list.model';
import {CampaignStats} from './campaign-stats.model';

@model({settings: {strict: false}})
export class Campaign extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @belongsTo(() => EmailTemplate)
  templateId?: number;

  @belongsTo(() => ContactList, {}, {name: 'listId'})
  listId?: number;

  @property({type: 'string', required: true})
  name: string;

  @property({
    type: 'string',
    default: 'draft',
    jsonSchema: {
      enum: ['draft', 'scheduled', 'sending', 'sent', 'failed'],
    },
  })
  status: string;

  @property({type: 'string'})
  scheduledAt?: string;

  @property({type: 'string'})
  sentAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  @hasOne(() => CampaignStats, {keyTo: 'campaignId'})
  stats: CampaignStats;

  constructor(data?: Partial<Campaign>) {
    super(data);
  }
}

export interface CampaignRelations {
  template?: EmailTemplate;
  list?: ContactList;
  stats?: CampaignStats;
}

export type CampaignWithRelations = Campaign & CampaignRelations;
