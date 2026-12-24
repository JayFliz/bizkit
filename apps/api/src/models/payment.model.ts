import {Entity, model, property, belongsTo} from '@loopback/repository';
import {Invoice} from './invoice.model';

@model({settings: {strict: false}})
export class Payment extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @belongsTo(() => Invoice)
  invoiceId: number;

  @property({type: 'number', required: true})
  amount: number;

  @property({type: 'string'})
  method?: string;

  @property({type: 'string'})
  reference?: string;

  @property({type: 'date', defaultFn: 'now'})
  paidAt?: string;

  constructor(data?: Partial<Payment>) {
    super(data);
  }
}

export type PaymentRelations = {invoice?: Invoice};
export type PaymentWithRelations = Payment & PaymentRelations;
