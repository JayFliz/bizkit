import {Count, CountSchema, Filter, repository, Where} from '@loopback/repository';
import {post, param, get, getModelSchemaRef, del, requestBody, response} from '@loopback/rest';
import {Payment} from '../models';
import {PaymentRepository} from '../repositories';

export class PaymentController {
  constructor(@repository(PaymentRepository) public paymentRepository: PaymentRepository) {}

  @post('/payments')
  @response(200, {description: 'Payment model instance', content: {'application/json': {schema: getModelSchemaRef(Payment)}}})
  async create(
    @requestBody({content: {'application/json': {schema: getModelSchemaRef(Payment, {title: 'NewPayment', exclude: ['id']})}}})
    payment: Omit<Payment, 'id'>,
  ): Promise<Payment> {
    return this.paymentRepository.create(payment);
  }

  @get('/payments')
  @response(200, {description: 'Array of Payment model instances', content: {'application/json': {schema: {type: 'array', items: getModelSchemaRef(Payment)}}}})
  async find(@param.filter(Payment) filter?: Filter<Payment>): Promise<Payment[]> {
    return this.paymentRepository.find(filter);
  }

  @del('/payments/{id}')
  @response(204, {description: 'Payment DELETE success'})
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    await this.paymentRepository.deleteById(id);
  }
}
