import {Entity, model, property, belongsTo} from '@loopback/repository';
import {Invoice} from './invoice.model';

@model({settings: {strict: false}})
export class InvoiceLineItem extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @belongsTo(() => Invoice)
  invoiceId: number;

  @property({type: 'string', required: true})
  description: string;

  @property({type: 'number', default: 1})
  quantity: number;

  @property({type: 'number', required: true})
  unitPrice: number;

  constructor(data?: Partial<InvoiceLineItem>) {
    super(data);
  }
}

export type InvoiceLineItemRelations = {invoice?: Invoice};
export type InvoiceLineItemWithRelations = InvoiceLineItem & InvoiceLineItemRelations;
