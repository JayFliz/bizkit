import {DefaultCrudRepository} from '@loopback/repository';
import {Payment, PaymentRelations} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject} from '@loopback/core';

export class PaymentRepository extends DefaultCrudRepository<Payment, typeof Payment.prototype.id, PaymentRelations> {
  constructor(@inject('datasources.memory') dataSource: MemoryDataSource) {
    super(Payment, dataSource);
  }
}
