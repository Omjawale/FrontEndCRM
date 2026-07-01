-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums (based on types.ts)
CREATE TYPE lead_status AS ENUM ('New', 'Not-Contacted', 'Interested', 'Closed', 'Rejected');
CREATE TYPE engagement_level AS ENUM ('High', 'Medium', 'Low');
CREATE TYPE task_status AS ENUM ('To Do', 'Inprogress', 'Completed');
CREATE TYPE priority AS ENUM ('High', 'Medium', 'Low');
CREATE TYPE on_time_status AS ENUM ('On Time', 'Delayed');

-- Branches
CREATE TABLE branches (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Roles
CREATE TABLE roles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  permissions JSONB DEFAULT '{}'::jsonb,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Employees
CREATE TABLE employees (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  emp_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  personal_email TEXT,
  official_email TEXT UNIQUE NOT NULL,
  mobile TEXT,
  gender TEXT,
  role_id UUID REFERENCES roles(id),
  branch_id UUID REFERENCES branches(id),
  status TEXT DEFAULT 'Active',
  photo_url TEXT,
  reporting_to UUID REFERENCES employees(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Leads (LeadV2)
CREATE TABLE leads (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  number TEXT,
  email TEXT,
  stage lead_status DEFAULT 'New',
  amount NUMERIC,
  dob DATE,
  assign_to UUID REFERENCES employees(id),
  business_details TEXT,
  next_follow_up_date TIMESTAMP WITH TIME ZONE,
  lead_source TEXT,
  item TEXT,
  owner_id UUID REFERENCES employees(id),
  created_on TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tasks
CREATE TABLE tasks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  heading TEXT NOT NULL,
  description TEXT,
  assign_to UUID REFERENCES employees(id),
  due_date TIMESTAMP WITH TIME ZONE,
  priority priority DEFAULT 'Medium',
  attachment TEXT,
  status task_status DEFAULT 'To Do',
  on_time_status on_time_status DEFAULT 'On Time',
  lead_id UUID REFERENCES leads(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tickets
CREATE TABLE tickets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  heading TEXT NOT NULL,
  description TEXT,
  assign_to UUID REFERENCES employees(id),
  due_date TIMESTAMP WITH TIME ZONE,
  required_time TEXT,
  priority priority DEFAULT 'Medium',
  attachment_url TEXT,
  lead_id UUID REFERENCES leads(id),
  status task_status DEFAULT 'To Do',
  on_time_status on_time_status DEFAULT 'On Time',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Products
CREATE TABLE products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Invoices
CREATE TABLE invoices (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  lead_id UUID REFERENCES leads(id),
  invoice_number TEXT UNIQUE NOT NULL,
  issue_date TIMESTAMP WITH TIME ZONE,
  due_date TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'Draft',
  tax_rate NUMERIC,
  sub_total NUMERIC,
  tax_amount NUMERIC,
  total_amount NUMERIC,
  items JSONB DEFAULT '[]'::jsonb, -- Storing items as JSONB for simplicity
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Payments
CREATE TABLE payments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  lead_id UUID REFERENCES leads(id),
  amount NUMERIC NOT NULL,
  status TEXT,
  method TEXT,
  transaction_id TEXT,
  notes TEXT,
  reminder_date TIMESTAMP WITH TIME ZONE,
  reminder_note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) - Optional but recommended
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
-- Add policies as needed (e.g., allow all for now for development)
CREATE POLICY "Allow all access" ON leads FOR ALL USING (true);
CREATE POLICY "Allow all access" ON employees FOR ALL USING (true);
CREATE POLICY "Allow all access" ON tasks FOR ALL USING (true);
