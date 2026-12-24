import {Filter, repository} from '@loopback/repository';
import {post, param, get, getModelSchemaRef, del, requestBody, response} from '@loopback/rest';
import {ContactListMember} from '../models';
import {ContactListMemberRepository} from '../repositories';

export class ContactListMemberController {
  constructor(@repository(ContactListMemberRepository) public repo: ContactListMemberRepository) {}

  @post('/contact-list-members')
  @response(200, {description: 'ContactListMember model instance', content: {'application/json': {schema: getModelSchemaRef(ContactListMember)}}})
  async create(
    @requestBody({content: {'application/json': {schema: getModelSchemaRef(ContactListMember, {title: 'NewContactListMember', exclude: ['id']})}}})
    member: Omit<ContactListMember, 'id'>,
  ): Promise<ContactListMember> {
    return this.repo.create(member);
  }

  @get('/contact-list-members')
  @response(200, {description: 'Array of ContactListMember', content: {'application/json': {schema: {type: 'array', items: getModelSchemaRef(ContactListMember)}}}})
  async find(@param.filter(ContactListMember) filter?: Filter<ContactListMember>): Promise<ContactListMember[]> {
    return this.repo.find(filter);
  }

  @del('/contact-list-members/{id}')
  @response(204, {description: 'ContactListMember DELETE success'})
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    await this.repo.deleteById(id);
  }
}
