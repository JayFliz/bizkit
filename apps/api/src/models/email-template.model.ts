import {Entity, model, property} from '@loopback/repository';

@model({settings: {strict: false}})
export class EmailTemplate extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @property({type: 'string', required: true})
  name: string;

  @property({type: 'string', required: true})
  subject: string;

  @property({type: 'object', required: true})
  content: object;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  constructor(data?: Partial<EmailTemplate>) {
    super(data);
  }
}

export type EmailTemplateRelations = {};
export type EmailTemplateWithRelations = EmailTemplate & EmailTemplateRelations;
