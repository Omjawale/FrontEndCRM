import { supabase } from './supabase';
import type { LeadV2, Employee, Task, Ticket, Invoice, Payment } from './types';

// --- Leads ---

export async function getLeads(): Promise<LeadV2[]> {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_on', { ascending: false });

  if (error) {
    console.error('Error fetching leads:', error);
    throw error;
  }

  return data.map((item: any) => ({
    id: item.id,
    name: item.contact_name, // Database column is 'contact_name'
    number: item.number,
    email: item.email,
    stage: item.status, // Database column is 'status'
    amount: item.amount,
    dob: item.dob,
    assignTo: item.owner_id,
    businessDetails: item.business_details,
    nextFollowUpDate: item.next_follow_up_date,
    leadSource: item.lead_source,
    item: item.item,
    ownerId: item.owner_id,
    createdOn: item.created_on || item.created_at,
    notes: item.notes || [],
    activityLog: item.activity_log || [],
  }));
}

export async function getLead(id: string): Promise<LeadV2 | null> {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching lead:', error);
    return null;
  }

  return {
    id: data.id,
    name: data.contact_name, // Database column is 'contact_name'
    number: data.number,
    email: data.email,
    stage: data.status, // Database column is 'status'
    amount: data.amount,
    dob: data.dob,
    assignTo: data.owner_id,
    businessDetails: data.business_details,
    nextFollowUpDate: data.next_follow_up_date,
    leadSource: data.lead_source,
    item: data.item,
    ownerId: data.owner_id,
    createdOn: data.created_on || data.created_at,
    notes: data.notes || [],
    activityLog: data.activity_log || [],
  };
}

export async function createLead(lead: Omit<LeadV2, 'id' | 'createdOn'>) {
  const dbLead: any = {
    contact_name: lead.name, // Database column is 'contact_name', not 'name'
    number: lead.number,
    email: lead.email,
    status: lead.stage, // Database column is 'status', not 'stage'
    lead_source: lead.leadSource,
    item: lead.item,
  };

  // Only add optional fields if they have values
  if (lead.amount !== undefined && lead.amount !== null) {
    dbLead.amount = lead.amount;
  }

  if (lead.assignTo) {
    dbLead.owner_id = lead.assignTo;
    dbLead.assign_to = lead.assignTo;
  }

  if (lead.businessDetails) {
    dbLead.business_details = lead.businessDetails;
  }

  if (lead.notes && lead.notes.length > 0) {
    dbLead.notes = lead.notes;
  }

  if (lead.activityLog && lead.activityLog.length > 0) {
    dbLead.activity_log = lead.activityLog;
  }

  const { data, error } = await supabase
    .from('leads')
    .insert([dbLead])
    .select()
    .single();

  if (error) {
    console.error('Error creating lead:', error);
    throw error;
  }

  return data;
}

export async function updateLead(id: string, updates: Partial<LeadV2>) {
  const dbUpdates: any = { ...updates };

  if (updates.name) { dbUpdates.contact_name = updates.name; delete dbUpdates.name; }
  if (updates.assignTo) { dbUpdates.owner_id = updates.assignTo; dbUpdates.assign_to = updates.assignTo; delete dbUpdates.assignTo; }
  if (updates.businessDetails) { dbUpdates.business_details = updates.businessDetails; delete dbUpdates.businessDetails; }
  if (updates.leadSource) { dbUpdates.lead_source = updates.leadSource; delete dbUpdates.leadSource; }
  if (updates.activityLog) { dbUpdates.activity_log = updates.activityLog; delete dbUpdates.activityLog; }
  if (updates.createdOn) { delete dbUpdates.createdOn; }

  const { data, error } = await supabase
    .from('leads')
    .update(dbUpdates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating lead:', error);
    throw error;
  }

  return data;
}

export async function deleteLead(id: string) {
  const { error } = await supabase
    .from('leads')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting lead:', error);
    throw error;
  }
}

// --- Employees ---

export async function getEmployees(): Promise<Employee[]> {
  const { data, error } = await supabase
    .from('employees')
    .select('*');

  if (error) {
    console.error('Error fetching employees:', error);
    return [];
  }

  return data.map((item: any) => ({
    id: item.id,
    name: `${item.first_name} ${item.last_name}`,
    empId: item.id, // Using UUID as empId for now
    personalEmail: item.email,
    officialEmail: item.email,
    mobile: item.mobile || 'N/A', // Added fallback
    gender: item.gender || 'Other', // Added fallback
    roleId: item.role,
    branchId: '', // Not in schema
    status: 'Active',
    photoUrl: '',
  }));
}

// --- Tasks ---

export async function getTasks(leadId?: string): Promise<Task[]> {
  let query = supabase.from('tasks').select('*').order('created_at', { ascending: false });

  if (leadId) {
    query = query.eq('lead_id', leadId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching tasks:', error);
    return [];
  }

  return data.map((item: any) => ({
    id: item.id,
    heading: item.heading || item.type, // Fallback to type if heading missing
    description: item.description,
    assignTo: item.assign_to || 'Unassigned',
    dueDate: item.due_date,
    priority: item.priority || 'Medium',
    status: item.status || 'To Do',
    onTimeStatus: 'On Time', // Default
    createdAt: item.created_at,
    leadId: item.lead_id,
  }));
}

export async function createTask(task: Omit<Task, 'id' | 'createdAt' | 'onTimeStatus'>) {
  const dbTask = {
    heading: task.heading,
    type: 'Task', // Default type
    description: task.description,
    assign_to: task.assignTo,
    due_date: task.dueDate,
    priority: task.priority,
    status: task.status,
    lead_id: task.leadId,
  };

  const { data, error } = await supabase
    .from('tasks')
    .insert([dbTask])
    .select()
    .single();

  if (error) {
    console.error('Error creating task:', error);
    throw error;
  }

  return data;
}

export async function updateTask(id: string, updates: Partial<Task>) {
  const dbUpdates: any = { ...updates };
  if (updates.assignTo) { dbUpdates.assign_to = updates.assignTo; delete dbUpdates.assignTo; }
  if (updates.dueDate) { dbUpdates.due_date = updates.dueDate; delete dbUpdates.dueDate; }

  const { data, error } = await supabase
    .from('tasks')
    .update(dbUpdates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating task:', error);
    throw error;
  }
  return data;
}

// --- Tickets ---

export async function getTickets(leadId?: string): Promise<Ticket[]> {
  let query = supabase.from('tickets').select('*').order('created_at', { ascending: false });

  if (leadId) {
    query = query.eq('leadId', leadId); // Note: Schema uses camelCase 'leadId' based on user input
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching tickets:', error);
    return [];
  }

  return data.map((item: any) => ({
    id: item.id,
    heading: item.heading,
    description: item.description,
    assignTo: item.assignTo,
    dueDate: item.dueDate,
    requiredTime: item.requiredTime,
    priority: item.priority,
    attachmentUrl: item.attachmentUrl,
    leadId: item.leadId,
    status: item.status,
    onTimeStatus: 'On Time',
    createdAt: item.created_at,
  }));
}

export async function createTicket(ticket: Omit<Ticket, 'id' | 'createdAt' | 'onTimeStatus'>) {
  const dbTicket = {
    heading: ticket.heading,
    description: ticket.description,
    assignTo: ticket.assignTo,
    dueDate: ticket.dueDate,
    requiredTime: ticket.requiredTime,
    priority: ticket.priority,
    status: ticket.status,
    leadId: ticket.leadId,
  };

  const { data, error } = await supabase
    .from('tickets')
    .insert([dbTicket])
    .select()
    .single();

  if (error) {
    console.error('Error creating ticket:', error);
    throw error;
  }
  return data;
}

export async function updateTicket(id: string, updates: Partial<Ticket>) {
  const { data, error } = await supabase
    .from('tickets')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating ticket:', error);
    throw error;
  }
  return data;
}

// --- Invoices ---

export async function getInvoices(leadId?: string): Promise<Invoice[]> {
  let query = supabase.from('invoices').select('*').order('created_at', { ascending: false });

  if (leadId) {
    query = query.eq('leadId', leadId); // Database uses camelCase 'leadId'
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching invoices:', error);
    return [];
  }

  return data.map((item: any) => ({
    id: item.id,
    leadId: item.leadId, // Database uses camelCase
    leadName: item.lead_name || 'Unknown',
    invoiceNumber: item.invoiceNumber, // Database uses camelCase
    issueDate: item.issueDate, // Database uses camelCase
    dueDate: item.dueDate, // Database uses camelCase
    status: item.status,
    items: item.items || [],
    taxRate: item.tax_rate || 0,
    subTotal: item.sub_total || 0,
    taxAmount: item.tax_amount || 0,
    totalAmount: item.totalAmount, // Database uses camelCase
    createdAt: item.created_at,
  }));
}

export async function createInvoice(invoice: Omit<Invoice, 'id' | 'createdAt'>) {
  const dbInvoice = {
    leadId: invoice.leadId,
    lead_name: invoice.leadName,
    invoiceNumber: invoice.invoiceNumber,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    status: invoice.status,
    items: invoice.items,
    tax_rate: invoice.taxRate,
    sub_total: invoice.subTotal,
    tax_amount: invoice.taxAmount,
    totalAmount: invoice.totalAmount,
  };

  const { data, error } = await supabase
    .from('invoices')
    .insert([dbInvoice])
    .select()
    .single();

  if (error) {
    console.error('Error creating invoice:', error);
    throw error;
  }
  return data;
}

// --- Payments ---

export async function getPayments(leadId?: string): Promise<Payment[]> {
  let query = supabase.from('payments').select('*').order('created_at', { ascending: false });

  if (leadId) {
    query = query.eq('leadId', leadId); // Database uses camelCase 'leadId'
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching payments:', error);
    return [];
  }

  return data.map((item: any) => ({
    id: item.id,
    leadId: item.leadId, // Database uses camelCase
    amount: item.amount,
    status: item.status,
    method: item.method,
    transactionId: item.transactionId, // Database uses camelCase
    notes: item.notes,
    reminderDate: item.reminderDate, // Database uses camelCase
    reminderNote: item.reminderNote, // Database uses camelCase
    createdAt: item.created_at,
  }));
}

export async function createPayment(payment: Omit<Payment, 'id' | 'createdAt'>) {
  const { data, error } = await supabase
    .from('payments')
    .insert([payment])
    .select()
    .single();

  if (error) {
    console.error('Error creating payment:', error);
    throw error;
  }
  return data;
}
