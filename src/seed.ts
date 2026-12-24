import {BizkitLbApplication} from './application';
import {
  UserRepository, CompanyRepository, ContactRepository,
  OpportunityRepository, ActivityRepository,
  EmailTemplateRepository, ContactListRepository, ContactListMemberRepository,
  CampaignRepository, CampaignStatsRepository,
  InvoiceRepository, InvoiceLineItemRepository, PaymentRepository,
  TicketRepository, TicketCommentRepository, TicketActivityRepository,
} from './repositories';

async function seed() {
  const app = new BizkitLbApplication();
  await app.boot();

  const userRepo = await app.getRepository(UserRepository);
  const companyRepo = await app.getRepository(CompanyRepository);
  const contactRepo = await app.getRepository(ContactRepository);
  const opportunityRepo = await app.getRepository(OpportunityRepository);
  const activityRepo = await app.getRepository(ActivityRepository);
  const templateRepo = await app.getRepository(EmailTemplateRepository);
  const listRepo = await app.getRepository(ContactListRepository);
  const memberRepo = await app.getRepository(ContactListMemberRepository);
  const campaignRepo = await app.getRepository(CampaignRepository);
  const statsRepo = await app.getRepository(CampaignStatsRepository);
  const invoiceRepo = await app.getRepository(InvoiceRepository);
  const lineItemRepo = await app.getRepository(InvoiceLineItemRepository);
  const paymentRepo = await app.getRepository(PaymentRepository);
  const ticketRepo = await app.getRepository(TicketRepository);
  const commentRepo = await app.getRepository(TicketCommentRepository);
  const ticketActivityRepo = await app.getRepository(TicketActivityRepository);

  // Clear all data
  await ticketActivityRepo.deleteAll();
  await commentRepo.deleteAll();
  await ticketRepo.deleteAll();
  await paymentRepo.deleteAll();
  await lineItemRepo.deleteAll();
  await invoiceRepo.deleteAll();
  await statsRepo.deleteAll();
  await campaignRepo.deleteAll();
  await memberRepo.deleteAll();
  await listRepo.deleteAll();
  await templateRepo.deleteAll();
  await activityRepo.deleteAll();
  await opportunityRepo.deleteAll();
  await contactRepo.deleteAll();
  await companyRepo.deleteAll();
  await userRepo.deleteAll();

  console.log('Seeding database...');

  // Users
  const users = await Promise.all([
    userRepo.create({email: 'admin@bizkit.app', name: 'Admin User', passwordHash: '$2a$10$placeholder', role: 'admin'}),
    userRepo.create({email: 'sarah@bizkit.app', name: 'Sarah Chen', passwordHash: '$2a$10$placeholder', role: 'staff'}),
    userRepo.create({email: 'mike@bizkit.app', name: 'Mike Johnson', passwordHash: '$2a$10$placeholder', role: 'staff'}),
  ]);
  console.log(`  Created ${users.length} users`);

  // Companies
  const companies = await Promise.all([
    companyRepo.create({name: 'Acme Corp', sector: 'Technology', city: 'London', website: 'https://acme.co'}),
    companyRepo.create({name: 'Bright Ideas Ltd', sector: 'Marketing', city: 'Manchester', website: 'https://brightideas.co.uk'}),
    companyRepo.create({name: 'CloudNine Solutions', sector: 'SaaS', city: 'Bristol', website: 'https://cloudnine.io'}),
    companyRepo.create({name: 'DataForge Analytics', sector: 'Data', city: 'Edinburgh', website: 'https://dataforge.co.uk'}),
    companyRepo.create({name: 'Evergreen Consulting', sector: 'Consulting', city: 'Birmingham'}),
  ]);
  console.log(`  Created ${companies.length} companies`);

  // Contacts
  const contacts = await Promise.all([
    contactRepo.create({companyId: companies[0].id, firstName: 'James', lastName: 'Wilson', email: 'james@acme.co', phone: '07700 900001', title: 'CTO'}),
    contactRepo.create({companyId: companies[0].id, firstName: 'Emma', lastName: 'Taylor', email: 'emma@acme.co', phone: '07700 900002', title: 'Head of Ops'}),
    contactRepo.create({companyId: companies[1].id, firstName: 'Oliver', lastName: 'Brown', email: 'oliver@brightideas.co.uk', phone: '07700 900003', title: 'MD'}),
    contactRepo.create({companyId: companies[2].id, firstName: 'Sophie', lastName: 'Davis', email: 'sophie@cloudnine.io', phone: '07700 900004', title: 'CEO'}),
    contactRepo.create({companyId: companies[2].id, firstName: 'Liam', lastName: 'Martinez', email: 'liam@cloudnine.io', title: 'VP Engineering'}),
    contactRepo.create({companyId: companies[3].id, firstName: 'Charlotte', lastName: 'White', email: 'charlotte@dataforge.co.uk', phone: '07700 900006', title: 'Head of Sales'}),
    contactRepo.create({companyId: companies[4].id, firstName: 'Harry', lastName: 'Anderson', email: 'harry@evergreen.co', title: 'Partner'}),
    contactRepo.create({firstName: 'Amelia', lastName: 'Thomas', email: 'amelia.thomas@gmail.com', phone: '07700 900008', title: 'Freelance Designer'}),
  ]);
  console.log(`  Created ${contacts.length} contacts`);

  // Opportunities
  const opps = await Promise.all([
    opportunityRepo.create({companyId: companies[0].id, contactId: contacts[0].id, ownerId: users[0].id, name: 'Acme Platform Rebuild', stage: 'proposal', value: 45000}),
    opportunityRepo.create({companyId: companies[1].id, contactId: contacts[2].id, ownerId: users[1].id, name: 'Bright Ideas Website Redesign', stage: 'qualified', value: 12000}),
    opportunityRepo.create({companyId: companies[2].id, contactId: contacts[3].id, ownerId: users[0].id, name: 'CloudNine Integration Project', stage: 'negotiation', value: 28000}),
    opportunityRepo.create({companyId: companies[3].id, contactId: contacts[5].id, ownerId: users[2].id, name: 'DataForge Dashboard Build', stage: 'identified', value: 8000}),
    opportunityRepo.create({companyId: companies[4].id, contactId: contacts[6].id, ownerId: users[1].id, name: 'Evergreen CRM Setup', stage: 'won', value: 15000}),
  ]);
  console.log(`  Created ${opps.length} opportunities`);

  // Activities
  const activities = await Promise.all([
    activityRepo.create({contactId: contacts[0].id, companyId: companies[0].id, userId: users[0].id!, type: 'meeting', subject: 'Initial scoping call', body: 'Discussed platform requirements and timeline', date: '2026-08-25'}),
    activityRepo.create({contactId: contacts[2].id, companyId: companies[1].id, userId: users[1].id!, type: 'email', subject: 'Follow up on proposal', body: 'Sent revised quote with updated timeline', date: '2026-08-27'}),
    activityRepo.create({contactId: contacts[3].id, companyId: companies[2].id, userId: users[0].id!, type: 'call', subject: 'Contract negotiation', body: 'Agreed on payment terms, final review pending', date: '2026-08-28'}),
    activityRepo.create({contactId: contacts[5].id, companyId: companies[3].id, userId: users[2].id!, type: 'note', subject: 'Research notes', body: 'Charlotte mentioned they need real-time dashboards', date: '2026-08-29'}),
    activityRepo.create({contactId: contacts[0].id, companyId: companies[0].id, userId: users[0].id!, type: 'email', subject: 'Sent technical spec', date: '2026-08-29'}),
  ]);
  console.log(`  Created ${activities.length} activities`);

  // Contact Lists
  const lists = await Promise.all([
    listRepo.create({name: 'Newsletter Subscribers', description: 'Monthly product newsletter'}),
    listRepo.create({name: 'Product Launch', description: 'Contacts for upcoming product launch'}),
  ]);
  await Promise.all([
    memberRepo.create({listId: lists[0].id!, contactId: contacts[0].id!}),
    memberRepo.create({listId: lists[0].id!, contactId: contacts[2].id!}),
    memberRepo.create({listId: lists[0].id!, contactId: contacts[3].id!}),
    memberRepo.create({listId: lists[0].id!, contactId: contacts[5].id!}),
    memberRepo.create({listId: lists[0].id!, contactId: contacts[7].id!}),
    memberRepo.create({listId: lists[1].id!, contactId: contacts[0].id!}),
    memberRepo.create({listId: lists[1].id!, contactId: contacts[3].id!}),
    memberRepo.create({listId: lists[1].id!, contactId: contacts[4].id!}),
  ]);
  console.log(`  Created ${lists.length} contact lists`);

  // Email Templates
  const templates = await Promise.all([
    templateRepo.create({
      name: 'Monthly Newsletter', subject: "What's new at Bizkit",
      content: [{type: 'heading', content: 'Monthly Update'}, {type: 'text', content: "Here's what we've been working on this month..."}, {type: 'button', content: 'Read More', url: 'https://bizkit.app/blog'}],
    }),
    templateRepo.create({
      name: 'Product Launch', subject: 'Introducing our new feature',
      content: [{type: 'heading', content: 'Something big is coming'}, {type: 'image', url: 'https://placehold.co/600x200', alt: 'Product banner'}, {type: 'text', content: "We're excited to announce our latest feature..."}, {type: 'button', content: 'Learn More', url: 'https://bizkit.app/launch'}],
    }),
  ]);
  console.log(`  Created ${templates.length} email templates`);

  // Campaigns
  const campaigns = await Promise.all([
    campaignRepo.create({templateId: templates[0].id, listId: lists[0].id, name: 'August Newsletter', status: 'sent', sentAt: '2026-08-15'}),
    campaignRepo.create({templateId: templates[1].id, listId: lists[1].id, name: 'Feature Launch Announcement', status: 'draft'}),
  ]);
  await statsRepo.create({campaignId: campaigns[0].id!, sent: 5, delivered: 5, opened: 3, clicked: 2, bounced: 0});
  console.log(`  Created ${campaigns.length} campaigns`);

  // Invoices
  const invoices = await Promise.all([
    invoiceRepo.create({reference: 'INV-2608-A1B2', companyId: companies[0].id, contactId: contacts[0].id, status: 'issued', dueDate: '2026-09-25'}),
    invoiceRepo.create({reference: 'INV-2608-C3D4', companyId: companies[2].id, contactId: contacts[3].id, status: 'paid', dueDate: '2026-08-15'}),
    invoiceRepo.create({reference: 'INV-2608-E5F6', companyId: companies[1].id, contactId: contacts[2].id, status: 'draft', dueDate: '2026-10-01'}),
    invoiceRepo.create({reference: 'INV-2608-G7H8', companyId: companies[4].id, contactId: contacts[6].id, status: 'issued', dueDate: '2026-09-15'}),
  ]);
  await Promise.all([
    lineItemRepo.create({invoiceId: invoices[0].id!, description: 'Platform development - Phase 1', quantity: 1, unitPrice: 22500}),
    lineItemRepo.create({invoiceId: invoices[0].id!, description: 'Project management', quantity: 40, unitPrice: 95}),
    lineItemRepo.create({invoiceId: invoices[1].id!, description: 'Integration setup', quantity: 1, unitPrice: 14000}),
    lineItemRepo.create({invoiceId: invoices[1].id!, description: 'Training sessions', quantity: 3, unitPrice: 500}),
    lineItemRepo.create({invoiceId: invoices[2].id!, description: 'Website redesign', quantity: 1, unitPrice: 6000}),
    lineItemRepo.create({invoiceId: invoices[3].id!, description: 'CRM setup & configuration', quantity: 1, unitPrice: 7500}),
    lineItemRepo.create({invoiceId: invoices[3].id!, description: 'Data migration', quantity: 1, unitPrice: 3000}),
  ]);
  await Promise.all([
    paymentRepo.create({invoiceId: invoices[1].id!, amount: 14000, method: 'bank_transfer', reference: 'PAY-001'}),
    paymentRepo.create({invoiceId: invoices[1].id!, amount: 1500, method: 'bank_transfer', reference: 'PAY-002'}),
  ]);
  console.log(`  Created ${invoices.length} invoices`);

  // Tickets
  const tickets = await Promise.all([
    ticketRepo.create({ticketNumber: 'TK-001', subject: 'Cannot access dashboard', body: 'Getting a 403 error when trying to view the main dashboard after logging in.', status: 'open', contactId: contacts[0].id, companyId: companies[0].id, createdBy: users[0].id!}),
    ticketRepo.create({ticketNumber: 'TK-002', subject: 'Invoice PDF not generating', body: 'When I click download PDF on invoice INV-2608-A1B2, nothing happens.', status: 'in_progress', contactId: contacts[2].id, companyId: companies[1].id, assignedTo: users[1].id, createdBy: users[0].id!}),
    ticketRepo.create({ticketNumber: 'TK-003', subject: 'Feature request: bulk email import', body: 'We need to import 500+ contacts from a CSV. Is this possible?', status: 'open', contactId: contacts[3].id, companyId: companies[2].id, createdBy: users[0].id!}),
    ticketRepo.create({ticketNumber: 'TK-004', subject: 'Payment confirmation email not sent', body: "Recorded a payment but the customer didn't receive a confirmation.", status: 'closed', contactId: contacts[5].id, companyId: companies[3].id, assignedTo: users[2].id, createdBy: users[1].id!}),
  ]);
  await Promise.all([
    commentRepo.create({ticketId: tickets[1].id!, authorId: users[1].id!, body: 'Looking into this — seems to be a rendering issue with the PDF library.'}),
    commentRepo.create({ticketId: tickets[1].id!, authorId: users[0].id!, body: 'Any update on this? Client is asking.'}),
    commentRepo.create({ticketId: tickets[3].id!, authorId: users[2].id!, body: 'Fixed — the Resend API key had expired. Renewed and resent the confirmation.'}),
  ]);
  await Promise.all([
    ticketActivityRepo.create({ticketId: tickets[1].id!, actorId: users[0].id!, action: 'assigned', newValue: 'Sarah Chen'}),
    ticketActivityRepo.create({ticketId: tickets[1].id!, actorId: users[1].id!, action: 'status_change', oldValue: 'open', newValue: 'in_progress'}),
    ticketActivityRepo.create({ticketId: tickets[3].id!, actorId: users[2].id!, action: 'status_change', oldValue: 'in_progress', newValue: 'closed'}),
  ]);
  console.log(`  Created ${tickets.length} tickets`);

  console.log('Seed complete!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
