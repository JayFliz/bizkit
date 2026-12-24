import {Filter, repository} from '@loopback/repository';
import {post, param, get, getModelSchemaRef, del, requestBody, response} from '@loopback/rest';
import {TicketActivity} from '../models';
import {TicketActivityRepository} from '../repositories';

export class TicketActivityController {
  constructor(@repository(TicketActivityRepository) public repo: TicketActivityRepository) {}

  @post('/ticket-activities')
  @response(200, {description: 'TicketActivity model instance', content: {'application/json': {schema: getModelSchemaRef(TicketActivity)}}})
  async create(
    @requestBody({content: {'application/json': {schema: getModelSchemaRef(TicketActivity, {title: 'NewTicketActivity', exclude: ['id']})}}})
    activity: Omit<TicketActivity, 'id'>,
  ): Promise<TicketActivity> {
    return this.repo.create(activity);
  }

  @get('/ticket-activities')
  @response(200, {description: 'Array of TicketActivity', content: {'application/json': {schema: {type: 'array', items: getModelSchemaRef(TicketActivity)}}}})
  async find(@param.filter(TicketActivity) filter?: Filter<TicketActivity>): Promise<TicketActivity[]> {
    return this.repo.find(filter);
  }
}
