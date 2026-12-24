import {repository} from '@loopback/repository';
import {get, response} from '@loopback/rest';
import {
  ContactRepository, CompanyRepository, OpportunityRepository,
  TicketRepository, InvoiceRepository, InvoiceLineItemRepository,
  CampaignRepository,
} from '../repositories';

export class DashboardController {
  constructor(
    @repository(ContactRepository) private contactRepo: ContactRepository,
    @repository(CompanyRepository) private companyRepo: CompanyRepository,
    @repository(OpportunityRepository) private oppRepo: OpportunityRepository,
    @repository(TicketRepository) private ticketRepo: TicketRepository,
    @repository(InvoiceRepository) private invoiceRepo: InvoiceRepository,
    @repository(InvoiceLineItemRepository) private lineItemRepo: InvoiceLineItemRepository,
    @repository(CampaignRepository) private campaignRepo: CampaignRepository,
  ) {}

  @get('/dashboard/stats')
  @response(200, {description: 'Dashboard statistics'})
  async getStats(): Promise<object> {
    const contactCount = (await this.contactRepo.count()).count;
    const companyCount = (await this.companyRepo.count()).count;

    const allOpps = await this.oppRepo.find({
      where: {and: [{stage: {neq: 'won'}}, {stage: {neq: 'lost'}}]},
    });
    const pipelineValue = allOpps.reduce((sum, o) => sum + (o.value ?? 0), 0);

    const openTickets = (await this.ticketRepo.count({status: {neq: 'closed'}})).count;

    const issuedInvoices = await this.invoiceRepo.find({
      where: {status: 'issued'},
      include: ['lineItems'],
    });
    const outstandingCount = issuedInvoices.length;
    let outstandingTotal = 0;
    for (const inv of issuedInvoices) {
      const items = (inv as any).lineItems ?? [];
      outstandingTotal += items.reduce(
        (s: number, li: any) => s + (li.quantity ?? 1) * (li.unitPrice ?? 0), 0,
      );
    }

    const draftCampaigns = (await this.campaignRepo.count({status: 'draft'})).count;

    return {
      contactCount,
      companyCount,
      pipelineValue,
      openTickets,
      outstandingInvoices: {count: outstandingCount, total: outstandingTotal},
      draftCampaigns,
    };
  }
}
