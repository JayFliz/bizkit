import {DefaultCrudRepository} from '@loopback/repository';
import {EmailTemplate, EmailTemplateRelations} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject} from '@loopback/core';

export class EmailTemplateRepository extends DefaultCrudRepository<EmailTemplate, typeof EmailTemplate.prototype.id, EmailTemplateRelations> {
  constructor(@inject('datasources.memory') dataSource: MemoryDataSource) {
    super(EmailTemplate, dataSource);
  }
}
