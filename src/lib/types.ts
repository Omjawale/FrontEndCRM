

export type LeadStatus = "New" | "Not-Contacted" | "Interested" | "Closed" | "Rejected";
export type EngagementLevel = "High" | "Medium" | "Low";

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  avatar: string;
  status: LeadStatus;
  engagement: EngagementLevel;
  value: number;
  industry: string;
  companySize: number;
  pastInteractions: string[];
}

export interface SalesPerson {
  id: string;
  name: string;
  avatar: string;
  totalSales: number;
  rank: number;
}

export interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  status: "Online" | "Offline";
  device?: "mobile" | "desktop";
}

export interface SalesTarget {
  totalTarget: number;
  completedAmount: number;
  earnedIncentive: number;
  potentialIncentive: number;
}

interface Note {
    text: string;
    date: string; // ISO string
    author: string;
}

export interface LeadV2 {
    id: string;
    name: string;
    number: string;
    email: string;
    stage: LeadStatus;
    notes: Note[];
    amount?: number;
    dob?: string;
    createdOn: string; // ISO string
    assignTo: string;
    businessDetails?: string;
    activityLog: { type: 'Mail' | 'WhatsApp'; message: string; timestamp: string }[];
    nextFollowUpDate?: string; // ISO string
    leadSource?: "website" | "referral" | "advertisement" | string;
    item?: "product-a" | "product-b" | "service-c" | string;
    ownerId?: string;
}

export interface UserProfile {
    id?: string;
    firstName: string;
    lastName: string;
    whatsappNumber: string;
    email: string;
    businessName?: string;
    industry?: string;
    ageOfBusiness?: string;
    teamSize?: string;
    pincode?: string;
}

export interface Branch {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
}

export interface RolePermissions {
  canAddLead: boolean;
  canBulkUpload: boolean;
  canAssignLeads: boolean;
  canAccessTickets: boolean;
  canAccessTasks: boolean;
  canAccessIntegrations: boolean;
  master: {
    canAccessBranches: boolean;
    canAccessRoles: boolean;
    canAccessTargets: boolean;
    canAccessIncentives: boolean;
    canAccessEmployees: boolean;
    canAccessLeadStages: boolean;
    canAccessLeadForms: boolean;
    canAccessStageForms: boolean;
  };
}

export interface Role {
    id: string;
    name: string;
    createdBy: string;
    permissions: RolePermissions;
}


export interface Employee {
    id: string;
    empId: string; // Auto-generated e.g. EMPATC001
    name: string;
    personalEmail: string;
    officialEmail: string;
    mobile: string;
    gender: 'Male' | 'Female' | 'Other';
    roleId: string;
    branchId: string;
    status: 'Active' | 'Inactive';
    photoUrl?: string;
    targetId?: string;
    incentiveId?: string;
    reportingTo?: string; // Employee ID of the senior/manager
    isProtected?: boolean; // Added to reliably identify the admin
}

export interface Target {
    id: string;
    name: string;
    basedOn: 'Number of Sales' | 'Sales Amount';
    value: string;
}

export interface IncentiveCriteria {
    module: string;
    group: string;
    from: string;
    to: string;
    value: string;
    valueType: 'Fixed' | 'Percentage';
}

export interface Incentive {
    id: string;
    name: string;
    criteria: IncentiveCriteria[];
    teamOverride?: boolean;
    overrideValue?: string;
}

export type TaskStatus = "To Do" | "Inprogress" | "Completed";
export type OnTimeStatus = "On Time" | "Delayed";
export type Priority = "High" | "Medium" | "Low";

export interface Task {
    id: string;
    heading: string;
    description?: string;
    assignTo: string;
    dueDate: string; // Should be ISO string
    priority: Priority;
    attachment?: string;
    status: TaskStatus;
    onTimeStatus: OnTimeStatus;
    createdAt: string; // Should be ISO string
    leadId?: string; // Link to the lead
}

export interface Ticket {
    id: string;
    heading: string;
    description?: string;
    assignTo: string;
    dueDate: string; // Should be ISO string
    requiredTime: string;
    priority: Priority;
    attachmentUrl?: string;
    leadId: string;
    status: TaskStatus;
    onTimeStatus: OnTimeStatus;
    createdAt: string; // Should be ISO string
}

export interface Filters {
  assignTo: string;
  stage: string;
  leadSource: string;
  item: string;
  date: Date | undefined;
}

export interface InvoiceItem {
    productId: string;
    quantity: number;
    price: number;
}

export interface Invoice {
    id: string;
    leadId: string;
    leadName: string;
    invoiceNumber: string;
    issueDate: string; // ISO String
    dueDate: string; // ISO String
    status: 'Draft' | 'Sent' | 'Paid' | 'Overdue';
    items: InvoiceItem[];
    taxRate: number;
    subTotal: number;
    taxAmount: number;
    totalAmount: number;
    createdAt: string; // ISO String
}

export interface Product {
    id: string;
    name: string;
    price: number;
    description?: string;
}

export interface LeadStage {
    id: string;
    name: string;
    isEditable: boolean;
}

export interface LeadAssignmentRule {
    id: string;
    stage: string;
    item: string;
    assignTo: string; // Employee ID
}

export interface Payment {
    id: string;
    leadId: string;
    amount: number;
    status: 'Paid' | 'Unpaid' | 'Partial';
    method: 'Cash' | 'UPI' | 'Cheque' | 'Bank Transfer';
    transactionId?: string;
    notes?: string;
    reminderDate?: string; // ISO string for date
    reminderNote?: string;
    createdAt: string; // ISO string
}

export interface Template {
    id: string;
    name: string;
    subject: string;
    body: string;
    createdBy: string;
}

export interface Call {
    id: string;
    leadId: string;
    agentId: string;
    startTime: string; // ISO String
    endTime: string; // ISO String
    duration: number; // in seconds
    outcome: string;
    recordingUrl?: string;
    transcription?: string;
    campaign?: string;
}

    