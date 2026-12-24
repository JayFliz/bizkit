import {Count, CountSchema, Filter, FilterExcludingWhere, repository, Where} from '@loopback/repository';
import {post, param, get, getModelSchemaRef, patch, del, requestBody, response} from '@loopback/rest';
import {EmailTemplate} from '../models';
import {EmailTemplateRepository} from '../repositories';

export class EmailTemplateController {
  constructor(@repository(EmailTemplateRepository) public repo: EmailTemplateRepository) {}

  @post('/email-templates')
  @response(200, {description: 'EmailTemplate model instance', content: {'application/json': {schema: getModelSchemaRef(EmailTemplate)}}})
  async create(
    @requestBody({content: {'application/json': {schema: getModelSchemaRef(EmailTemplate, {title: 'NewEmailTemplate', exclude: ['id']})}}})
    template: Omit<EmailTemplate, 'id'>,
  ): Promise<EmailTemplate> {
    return this.repo.create(template);
  }

  @get('/email-templates')
  @response(200, {description: 'Array of EmailTemplate', content: {'application/json': {schema: {type: 'array', items: getModelSchemaRef(EmailTemplate)}}}})
  async find(@param.filter(EmailTemplate) filter?: Filter<EmailTemplate>): Promise<EmailTemplate[]> {
    return this.repo.find(filter);
  }

  @get('/email-templates/{id}')
  @response(200, {description: 'EmailTemplate model instance', content: {'application/json': {schema: getModelSchemaRef(EmailTemplate)}}})
  async findById(@param.path.number('id') id: number, @param.filter(EmailTemplate, {exclude: 'where'}) filter?: FilterExcludingWhere<EmailTemplate>): Promise<EmailTemplate> {
    return this.repo.findById(id, filter);
  }

  @patch('/email-templates/{id}')
  @response(204, {description: 'EmailTemplate PATCH success'})
  async updateById(@param.path.number('id') id: number, @requestBody({content: {'application/json': {schema: getModelSchemaRef(EmailTemplate, {partial: true})}}}) t: EmailTemplate): Promise<void> {
    await this.repo.updateById(id, t);
  }

  @del('/email-templates/{id}')
  @response(204, {description: 'EmailTemplate DELETE success'})
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    await this.repo.deleteById(id);
  }
}
