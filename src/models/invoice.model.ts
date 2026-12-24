import {Entity, model, property, belongsTo, hasMany} from '@loopback/repository';
import {Company} from './company.model';
import {Contact} from './contact.model';
import {InvoiceLineItem} from './invoice-line-item.model';
import {Payment} from './payment.model';

@model({settings: {strict: false}})
export class Invoice extends Entity {
  @property({type: 'number', id: true, generated: true})
  id?: number;

  @property({type: 'string', required: true, index: {unique: true}})
  reference: string;

  @belongsTo(() => Company)
  companyId?: number;

  @belongsTo(() => Contact)
  contactId?: number;

  @property({
    type: 'string',
    default: 'draft',
    jsonSchema: {
      enum: ['draft', 'issued', 'partially_paid', 'paid', 'cancelled'],
    },
  })
  status: string;

  @property({type: 'string'})
  dueDate?: string;

  @property({type: 'string'})
  notes?: string;

  @property({type: 'string'})
  cancelReason?: string;

  @property({type: 'date', defaultFn: 'now'})
  createdAt?: string;

  @property({type: 'date', defaultFn: 'now'})
  updatedAt?: string;

  @hasMany(() => InvoiceLineItem, {keyTo: 'invoiceId'})
  lineItems: InvoiceLineItem[];

  @hasMany(() => Payment, {keyTo: 'invoiceId'})
  payments: Payment[];

  constructor(data?: Partial<Invoice>) {
    super(data);
  }
}

export interface InvoiceRelations {
  company?: Company;
  contact?: Contact;
  lineItems?: InvoiceLineItem[];
  payments?: Payment[];
}

export type InvoiceWithRelations = Invoice & InvoiceRelations;
