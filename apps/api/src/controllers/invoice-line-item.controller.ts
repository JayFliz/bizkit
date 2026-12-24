import {Count, CountSchema, Filter, repository, Where} from '@loopback/repository';
import {post, param, get, getModelSchemaRef, patch, del, requestBody, response} from '@loopback/rest';
import {InvoiceLineItem} from '../models';
import {InvoiceLineItemRepository} from '../repositories';

export class InvoiceLineItemController {
  constructor(@repository(InvoiceLineItemRepository) public repo: InvoiceLineItemRepository) {}

  @post('/invoice-line-items')
  @response(200, {description: 'InvoiceLineItem model instance', content: {'application/json': {schema: getModelSchemaRef(InvoiceLineItem)}}})
  async create(
    @requestBody({content: {'application/json': {schema: getModelSchemaRef(InvoiceLineItem, {title: 'NewInvoiceLineItem', exclude: ['id']})}}})
    item: Omit<InvoiceLineItem, 'id'>,
  ): Promise<InvoiceLineItem> {
    return this.repo.create(item);
  }

  @get('/invoice-line-items')
  @response(200, {description: 'Array of InvoiceLineItem', content: {'application/json': {schema: {type: 'array', items: getModelSchemaRef(InvoiceLineItem)}}}})
  async find(@param.filter(InvoiceLineItem) filter?: Filter<InvoiceLineItem>): Promise<InvoiceLineItem[]> {
    return this.repo.find(filter);
  }

  @patch('/invoice-line-items/{id}')
  @response(204, {description: 'InvoiceLineItem PATCH success'})
  async updateById(@param.path.number('id') id: number, @requestBody({content: {'application/json': {schema: getModelSchemaRef(InvoiceLineItem, {partial: true})}}}) item: InvoiceLineItem): Promise<void> {
    await this.repo.updateById(id, item);
  }

  @del('/invoice-line-items/{id}')
  @response(204, {description: 'InvoiceLineItem DELETE success'})
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    await this.repo.deleteById(id);
  }
}
