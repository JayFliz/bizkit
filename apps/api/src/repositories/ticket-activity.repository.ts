import {DefaultCrudRepository} from '@loopback/repository';
import {TicketActivity, TicketActivityRelations} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject} from '@loopback/core';

export class TicketActivityRepository extends DefaultCrudRepository<TicketActivity, typeof TicketActivity.prototype.id, TicketActivityRelations> {
  constructor(@inject('datasources.memory') dataSource: MemoryDataSource) {
    super(TicketActivity, dataSource);
  }
}
