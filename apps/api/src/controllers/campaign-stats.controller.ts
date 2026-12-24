import {Count, CountSchema, Filter, FilterExcludingWhere, repository, Where} from '@loopback/repository';
import {post, param, get, getModelSchemaRef, patch, del, requestBody, response} from '@loopback/rest';
import {CampaignStats} from '../models';
import {CampaignStatsRepository} from '../repositories';

export class CampaignStatsController {
  constructor(@repository(CampaignStatsRepository) public repo: CampaignStatsRepository) {}

  @post('/campaign-stats')
  @response(200, {description: 'CampaignStats model instance', content: {'application/json': {schema: getModelSchemaRef(CampaignStats)}}})
  async create(
    @requestBody({content: {'application/json': {schema: getModelSchemaRef(CampaignStats, {title: 'NewCampaignStats', exclude: ['id']})}}})
    data: Omit<CampaignStats, 'id'>,
  ): Promise<CampaignStats> {
    return this.repo.create(data);
  }

  @get('/campaign-stats')
  @response(200, {description: 'Array of CampaignStats', content: {'application/json': {schema: {type: 'array', items: getModelSchemaRef(CampaignStats, {includeRelations: true})}}}})
  async find(@param.filter(CampaignStats) filter?: Filter<CampaignStats>): Promise<CampaignStats[]> {
    return this.repo.find(filter);
  }

  @get('/campaign-stats/{id}')
  @response(200, {description: 'CampaignStats model instance', content: {'application/json': {schema: getModelSchemaRef(CampaignStats, {includeRelations: true})}}})
  async findById(@param.path.number('id') id: number, @param.filter(CampaignStats, {exclude: 'where'}) filter?: FilterExcludingWhere<CampaignStats>): Promise<CampaignStats> {
    return this.repo.findById(id, filter);
  }

  @patch('/campaign-stats/{id}')
  @response(204, {description: 'CampaignStats PATCH success'})
  async updateById(@param.path.number('id') id: number, @requestBody({content: {'application/json': {schema: getModelSchemaRef(CampaignStats, {partial: true})}}}) data: CampaignStats): Promise<void> {
    await this.repo.updateById(id, data);
  }

  @del('/campaign-stats/{id}')
  @response(204, {description: 'CampaignStats DELETE success'})
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    await this.repo.deleteById(id);
  }
}
