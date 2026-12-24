import {DefaultCrudRepository, BelongsToAccessor, HasManyRepositoryFactory, repository} from '@loopback/repository';
import {Ticket, TicketRelations, Contact, Company, User, TicketComment, TicketActivity} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject, Getter} from '@loopback/core';
import {ContactRepository} from './contact.repository';
import {CompanyRepository} from './company.repository';
import {UserRepository} from './user.repository';
import {TicketCommentRepository} from './ticket-comment.repository';
import {TicketActivityRepository} from './ticket-activity.repository';

export class TicketRepository extends DefaultCrudRepository<Ticket, typeof Ticket.prototype.id, TicketRelations> {
  public readonly contact: BelongsToAccessor<Contact, typeof Ticket.prototype.id>;
  public readonly company: BelongsToAccessor<Company, typeof Ticket.prototype.id>;
  public readonly assignee: BelongsToAccessor<User, typeof Ticket.prototype.id>;
  public readonly creator: BelongsToAccessor<User, typeof Ticket.prototype.id>;
  public readonly comments: HasManyRepositoryFactory<TicketComment, typeof Ticket.prototype.id>;
  public readonly activityLog: HasManyRepositoryFactory<TicketActivity, typeof Ticket.prototype.id>;

  constructor(
    @inject('datasources.memory') dataSource: MemoryDataSource,
    @repository.getter('ContactRepository') contactRepoGetter: Getter<ContactRepository>,
    @repository.getter('CompanyRepository') companyRepoGetter: Getter<CompanyRepository>,
    @repository.getter('UserRepository') userRepoGetter: Getter<UserRepository>,
    @repository.getter('TicketCommentRepository') commentRepoGetter: Getter<TicketCommentRepository>,
    @repository.getter('TicketActivityRepository') activityRepoGetter: Getter<TicketActivityRepository>,
  ) {
    super(Ticket, dataSource);
    this.contact = this.createBelongsToAccessorFor('contact', contactRepoGetter);
    this.registerInclusionResolver('contact', this.contact.inclusionResolver);
    this.company = this.createBelongsToAccessorFor('company', companyRepoGetter);
    this.registerInclusionResolver('company', this.company.inclusionResolver);
    this.assignee = this.createBelongsToAccessorFor('assignee', userRepoGetter);
    this.registerInclusionResolver('assignee', this.assignee.inclusionResolver);
    this.creator = this.createBelongsToAccessorFor('creator', userRepoGetter);
    this.registerInclusionResolver('creator', this.creator.inclusionResolver);
    this.comments = this.createHasManyRepositoryFactoryFor('comments', commentRepoGetter);
    this.registerInclusionResolver('comments', this.comments.inclusionResolver);
    this.activityLog = this.createHasManyRepositoryFactoryFor('activityLog', activityRepoGetter);
    this.registerInclusionResolver('activityLog', this.activityLog.inclusionResolver);
  }
}
