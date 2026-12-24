import {DefaultCrudRepository} from '@loopback/repository';
import {TicketComment, TicketCommentRelations} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject} from '@loopback/core';

export class TicketCommentRepository extends DefaultCrudRepository<TicketComment, typeof TicketComment.prototype.id, TicketCommentRelations> {
  constructor(@inject('datasources.memory') dataSource: MemoryDataSource) {
    super(TicketComment, dataSource);
  }
}
