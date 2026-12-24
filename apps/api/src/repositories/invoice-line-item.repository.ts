import {DefaultCrudRepository} from '@loopback/repository';
import {InvoiceLineItem, InvoiceLineItemRelations} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject} from '@loopback/core';

export class InvoiceLineItemRepository extends DefaultCrudRepository<InvoiceLineItem, typeof InvoiceLineItem.prototype.id, InvoiceLineItemRelations> {
  constructor(@inject('datasources.memory') dataSource: MemoryDataSource) {
    super(InvoiceLineItem, dataSource);
  }
}
