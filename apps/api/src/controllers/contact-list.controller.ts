import {Count, CountSchema, Filter, FilterExcludingWhere, repository, Where} from '@loopback/repository';
import {post, param, get, getModelSchemaRef, patch, del, requestBody, response} from '@loopback/rest';
import {ContactList} from '../models';
import {ContactListRepository} from '../repositories';

export class ContactListController {
  constructor(@repository(ContactListRepository) public repo: ContactListRepository) {}

  @post('/contact-lists')
  @response(200, {description: 'ContactList model instance', content: {'application/json': {schema: getModelSchemaRef(ContactList)}}})
  async create(
    @requestBody({content: {'application/json': {schema: getModelSchemaRef(ContactList, {title: 'NewContactList', exclude: ['id']})}}})
    list: Omit<ContactList, 'id'>,
  ): Promise<ContactList> {
    return this.repo.create(list);
  }

  @get('/contact-lists')
  @response(200, {description: 'Array of ContactList', content: {'application/json': {schema: {type: 'array', items: getModelSchemaRef(ContactList, {includeRelations: true})}}}})
  async find(@param.filter(ContactList) filter?: Filter<ContactList>): Promise<ContactList[]> {
    return this.repo.find(filter);
  }

  @get('/contact-lists/{id}')
  @response(200, {description: 'ContactList model instance', content: {'application/json': {schema: getModelSchemaRef(ContactList, {includeRelations: true})}}})
  async findById(@param.path.number('id') id: number, @param.filter(ContactList, {exclude: 'where'}) filter?: FilterExcludingWhere<ContactList>): Promise<ContactList> {
    return this.repo.findById(id, filter);
  }

  @patch('/contact-lists/{id}')
  @response(204, {description: 'ContactList PATCH success'})
  async updateById(@param.path.number('id') id: number, @requestBody({content: {'application/json': {schema: getModelSchemaRef(ContactList, {partial: true})}}}) list: ContactList): Promise<void> {
    await this.repo.updateById(id, list);
  }

  @del('/contact-lists/{id}')
  @response(204, {description: 'ContactList DELETE success'})
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    await this.repo.deleteById(id);
  }
}
