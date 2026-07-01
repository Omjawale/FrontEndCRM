-- Add missing columns to tasks table
ALTER TABLE public.tasks 
ADD COLUMN IF NOT EXISTS heading text,
ADD COLUMN IF NOT EXISTS status text DEFAULT 'To Do',
ADD COLUMN IF NOT EXISTS assign_to text;

-- Add missing columns to tickets table
ALTER TABLE public.tickets
ADD COLUMN IF NOT EXISTS title text; -- 'heading' already exists in your schema but good to double check

-- Add missing columns to invoices table
ALTER TABLE public.invoices
ADD COLUMN IF NOT EXISTS items jsonb DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS tax_rate numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS sub_total numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS tax_amount numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS lead_name text;

-- Add missing columns to payments table
-- (Your schema already has most, just ensuring consistency)

-- Add missing columns to leads table if needed (mapping frontend 'stage' to DB 'stage' is fine)
-- Your schema has 'stage' text, which is perfect.
