import {Count, CountSchema, Filter, FilterExcludingWhere, repository, Where} from '@loopback/repository';
import {post, param, get, getModelSchemaRef, patch, del, requestBody, response} from '@loopback/rest';
import {Opportunity} from '../models';
import {OpportunityRepository} from '../repositories';

export class OpportunityController {
  constructor(@repository(OpportunityRepository) public opportunityRepository: OpportunityRepository) {}

  @post('/opportunities')
  @response(200, {description: 'Opportunity model instance', content: {'application/json': {schema: getModelSchemaRef(Opportunity)}}})
  async create(
    @requestBody({content: {'application/json': {schema: getModelSchemaRef(Opportunity, {title: 'NewOpportunity', exclude: ['id']})}}})
    opportunity: Omit<Opportunity, 'id'>,
  ): Promise<Opportunity> {
    return this.opportunityRepository.create(opportunity);
  }

  @get('/opportunities/count')
  @response(200, {description: 'Opportunity model count', content: {'application/json': {schema: CountSchema}}})
  async count(@param.where(Opportunity) where?: Where<Opportunity>): Promise<Count> {
    return this.opportunityRepository.count(where);
  }

  @get('/opportunities')
  @response(200, {description: 'Array of Opportunity model instances', content: {'application/json': {schema: {type: 'array', items: getModelSchemaRef(Opportunity, {includeRelations: true})}}}})
  async find(@param.filter(Opportunity) filter?: Filter<Opportunity>): Promise<Opportunity[]> {
    return this.opportunityRepository.find(filter);
  }

  @get('/opportunities/{id}')
  @response(200, {description: 'Opportunity model instance', content: {'application/json': {schema: getModelSchemaRef(Opportunity, {includeRelations: true})}}})
  async findById(
    @param.path.number('id') id: number,
    @param.filter(Opportunity, {exclude: 'where'}) filter?: FilterExcludingWhere<Opportunity>,
  ): Promise<Opportunity> {
    return this.opportunityRepository.findById(id, filter);
  }

  @patch('/opportunities/{id}')
  @response(204, {description: 'Opportunity PATCH success'})
  async updateById(@param.path.number('id') id: number, @requestBody({content: {'application/json': {schema: getModelSchemaRef(Opportunity, {partial: true})}}}) opp: Opportunity): Promise<void> {
    await this.opportunityRepository.updateById(id, opp);
  }

  @del('/opportunities/{id}')
  @response(204, {description: 'Opportunity DELETE success'})
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    await this.opportunityRepository.deleteById(id);
  }
}
