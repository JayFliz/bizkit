import {DefaultCrudRepository, BelongsToAccessor, HasManyRepositoryFactory, repository} from '@loopback/repository';
import {Invoice, InvoiceRelations, Company, Contact, InvoiceLineItem, Payment} from '../models';
import {MemoryDataSource} from '../datasources';
import {inject, Getter} from '@loopback/core';
import {CompanyRepository} from './company.repository';
import {ContactRepository} from './contact.repository';
import {InvoiceLineItemRepository} from './invoice-line-item.repository';
import {PaymentRepository} from './payment.repository';

export class InvoiceRepository extends DefaultCrudRepository<Invoice, typeof Invoice.prototype.id, InvoiceRelations> {
  public readonly company: BelongsToAccessor<Company, typeof Invoice.prototype.id>;
  public readonly contact: BelongsToAccessor<Contact, typeof Invoice.prototype.id>;
  public readonly lineItems: HasManyRepositoryFactory<InvoiceLineItem, typeof Invoice.prototype.id>;
  public readonly payments: HasManyRepositoryFactory<Payment, typeof Invoice.prototype.id>;

  constructor(
    @inject('datasources.memory') dataSource: MemoryDataSource,
    @repository.getter('CompanyRepository') companyRepoGetter: Getter<CompanyRepository>,
    @repository.getter('ContactRepository') contactRepoGetter: Getter<ContactRepository>,
    @repository.getter('InvoiceLineItemRepository') lineItemRepoGetter: Getter<InvoiceLineItemRepository>,
    @repository.getter('PaymentRepository') paymentRepoGetter: Getter<PaymentRepository>,
  ) {
    super(Invoice, dataSource);
    this.company = this.createBelongsToAccessorFor('company', companyRepoGetter);
    this.registerInclusionResolver('company', this.company.inclusionResolver);
    this.contact = this.createBelongsToAccessorFor('contact', contactRepoGetter);
    this.registerInclusionResolver('contact', this.contact.inclusionResolver);
    this.lineItems = this.createHasManyRepositoryFactoryFor('lineItems', lineItemRepoGetter);
    this.registerInclusionResolver('lineItems', this.lineItems.inclusionResolver);
    this.payments = this.createHasManyRepositoryFactoryFor('payments', paymentRepoGetter);
    this.registerInclusionResolver('payments', this.payments.inclusionResolver);
  }
}
