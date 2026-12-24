import {Filter, repository} from '@loopback/repository';
import {post, param, get, getModelSchemaRef, del, requestBody, response} from '@loopback/rest';
import {TicketComment} from '../models';
import {TicketCommentRepository} from '../repositories';

export class TicketCommentController {
  constructor(@repository(TicketCommentRepository) public repo: TicketCommentRepository) {}

  @post('/ticket-comments')
  @response(200, {description: 'TicketComment model instance', content: {'application/json': {schema: getModelSchemaRef(TicketComment)}}})
  async create(
    @requestBody({content: {'application/json': {schema: getModelSchemaRef(TicketComment, {title: 'NewTicketComment', exclude: ['id']})}}})
    comment: Omit<TicketComment, 'id'>,
  ): Promise<TicketComment> {
    return this.repo.create(comment);
  }

  @get('/ticket-comments')
  @response(200, {description: 'Array of TicketComment', content: {'application/json': {schema: {type: 'array', items: getModelSchemaRef(TicketComment)}}}})
  async find(@param.filter(TicketComment) filter?: Filter<TicketComment>): Promise<TicketComment[]> {
    return this.repo.find(filter);
  }

  @del('/ticket-comments/{id}')
  @response(204, {description: 'TicketComment DELETE success'})
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    await this.repo.deleteById(id);
  }
}
