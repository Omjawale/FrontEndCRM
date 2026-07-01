import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const realSupabase = createClient(supabaseUrl, supabaseAnonKey);

let isOffline = false;

if (typeof window !== 'undefined') {
  if (localStorage.getItem('crm_supabase_offline') === 'true') {
    isOffline = true;
    console.warn('[CRM Supabase Fallback] Running in Local Mock Database mode. Clear localStorage to retry remote connection.');
  }
}

// Initial Mock Data Helper
function getInitialMockData(table: string): any[] {
  if (table === 'employees') {
    return [
      {
        id: 'emp-1',
        first_name: 'Amit',
        last_name: 'Sharma',
        email: 'amit.sharma@grahakk.com',
        mobile: '9876543210',
        gender: 'Male',
        role: 'Sales Manager',
        status: 'Active'
      },
      {
        id: 'emp-2',
        first_name: 'Priya',
        last_name: 'Patel',
        email: 'priya.patel@grahakk.com',
        mobile: '9876543211',
        gender: 'Female',
        role: 'Sales Executive',
        status: 'Active'
      },
      {
        id: 'emp-3',
        first_name: 'Vikram',
        last_name: 'Singh',
        email: 'vikram.singh@grahakk.com',
        mobile: '9876543212',
        gender: 'Male',
        role: 'Sales Executive',
        status: 'Active'
      }
    ];
  }
  
  if (table === 'leads') {
    return [
      {
        id: 'lead-1',
        contact_name: 'Rohan Mehta',
        number: '9812345678',
        email: 'rohan.mehta@example.com',
        status: 'New',
        amount: 45000,
        dob: '1992-05-15',
        owner_id: 'emp-2',
        lead_source: 'website',
        item: 'product-a',
        created_on: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
        notes: [{ text: 'Interested in product-a features.', date: new Date().toISOString(), author: 'Priya Patel' }],
        activity_log: [{ type: 'Mail', message: 'Sent introductory brochure', timestamp: new Date().toISOString() }]
      },
      {
        id: 'lead-2',
        contact_name: 'Sunita Rao',
        number: '9823456789',
        email: 'sunita.rao@example.com',
        status: 'Interested',
        amount: 120000,
        dob: '1988-11-20',
        owner_id: 'emp-1',
        lead_source: 'referral',
        item: 'product-b',
        created_on: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
        notes: [{ text: 'Requesting discount on enterprise license.', date: new Date().toISOString(), author: 'Amit Sharma' }],
        activity_log: [{ type: 'WhatsApp', message: 'Discussed pricing models', timestamp: new Date().toISOString() }]
      },
      {
        id: 'lead-3',
        contact_name: 'Karan Malhotra',
        number: '9834567890',
        email: 'karan.m@example.com',
        status: 'Closed',
        amount: 85000,
        dob: '1995-02-10',
        owner_id: 'emp-2',
        lead_source: 'advertisement',
        item: 'service-c',
        created_on: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
        notes: [{ text: 'Deal closed successfully.', date: new Date().toISOString(), author: 'Priya Patel' }],
        activity_log: []
      },
      {
        id: 'lead-4',
        contact_name: 'Anjali Desai',
        number: '9845678901',
        email: 'anjali.d@example.com',
        status: 'Not-Contacted',
        amount: 30000,
        dob: '1990-08-05',
        owner_id: 'emp-3',
        lead_source: 'website',
        item: 'product-a',
        created_on: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
        notes: [],
        activity_log: []
      }
    ];
  }

  if (table === 'tasks') {
    return [
      {
        id: 'task-1',
        heading: 'Call Rohan Mehta',
        type: 'Task',
        description: 'Introduce product options and share pricing brochure.',
        assign_to: 'emp-2',
        due_date: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
        priority: 'High',
        status: 'To Do',
        lead_id: 'lead-1',
        created_at: new Date().toISOString()
      },
      {
        id: 'task-2',
        heading: 'Follow up with Sunita Rao',
        type: 'Task',
        description: 'Verify if the corporate discount proposal was approved.',
        assign_to: 'emp-1',
        due_date: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString(),
        priority: 'Medium',
        status: 'Inprogress',
        lead_id: 'lead-2',
        created_at: new Date().toISOString()
      }
    ];
  }

  if (table === 'tickets') {
    return [
      {
        id: 'ticket-1',
        heading: 'Login Issue',
        description: 'User cannot login with Google OAuth.',
        assignTo: 'emp-1',
        dueDate: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
        requiredTime: '2 hours',
        priority: 'High',
        status: 'To Do',
        leadId: 'lead-2',
        created_at: new Date().toISOString()
      }
    ];
  }

  return [];
}

// Mock Query Builder
class MockBuilder {
  private table: string;
  private filters: Array<(item: any) => boolean> = [];
  private orderCol: string | null = null;
  private orderAsc = true;
  private isSingle = false;
  private limitVal: number | null = null;

  constructor(table: string) {
    this.table = table;
  }

  select(fields: string = '*') {
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push((item) => {
      const itemVal = item[column];
      return String(itemVal) === String(value);
    });
    return this;
  }

  order(column: string, { ascending = true } = {}) {
    this.orderCol = column;
    this.orderAsc = ascending;
    return this;
  }

  limit(count: number) {
    this.limitVal = count;
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  async then(onfulfilled?: (value: any) => any) {
    try {
      const data = await this.execute();
      const res = { data, error: null, count: data ? (Array.isArray(data) ? data.length : 1) : 0, status: 200, statusText: 'OK' };
      if (onfulfilled) {
        return onfulfilled(res);
      }
      return res;
    } catch (error: any) {
      const res = { data: null, error, count: null, status: 500, statusText: 'Internal Server Error' };
      if (onfulfilled) {
        return onfulfilled(res);
      }
      return res;
    }
  }

  private async execute() {
    const key = `crm_mock_${this.table}`;
    let items: any[] = [];
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(key);
      if (stored) {
        items = JSON.parse(stored);
      } else {
        items = getInitialMockData(this.table);
        localStorage.setItem(key, JSON.stringify(items));
      }
    }

    let filtered = [...items];
    for (const filter of this.filters) {
      filtered = filtered.filter(filter);
    }

    if (this.orderCol) {
      filtered.sort((a, b) => {
        const valA = a[this.orderCol!];
        const valB = b[this.orderCol!];
        if (valA < valB) return this.orderAsc ? -1 : 1;
        if (valA > valB) return this.orderAsc ? 1 : -1;
        return 0;
      });
    }

    if (this.limitVal !== null) {
      filtered = filtered.slice(0, this.limitVal);
    }

    if (this.isSingle) {
      return filtered[0] || null;
    }

    return filtered;
  }

  insert(values: any[]) {
    return {
      select: () => {
        return {
          single: async () => {
            const key = `crm_mock_${this.table}`;
            let items: any[] = [];
            if (typeof window !== 'undefined') {
              items = JSON.parse(localStorage.getItem(key) || '[]');
            }
            const newItems = values.map(v => ({
              id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'mock-uuid-' + Math.random().toString(36).substr(2, 9),
              created_at: new Date().toISOString(),
              created_on: new Date().toISOString(),
              ...v
            }));
            items.push(...newItems);
            if (typeof window !== 'undefined') {
              localStorage.setItem(key, JSON.stringify(items));
            }
            return { data: newItems[0], error: null };
          },
          then: async (onfulfilled: any) => {
            const key = `crm_mock_${this.table}`;
            let items: any[] = [];
            if (typeof window !== 'undefined') {
              items = JSON.parse(localStorage.getItem(key) || '[]');
            }
            const newItems = values.map(v => ({
              id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'mock-uuid-' + Math.random().toString(36).substr(2, 9),
              created_at: new Date().toISOString(),
              created_on: new Date().toISOString(),
              ...v
            }));
            items.push(...newItems);
            if (typeof window !== 'undefined') {
              localStorage.setItem(key, JSON.stringify(items));
            }
            return onfulfilled({ data: newItems, error: null });
          }
        };
      },
      then: async (onfulfilled: any) => {
        const key = `crm_mock_${this.table}`;
        let items: any[] = [];
        if (typeof window !== 'undefined') {
          items = JSON.parse(localStorage.getItem(key) || '[]');
        }
        const newItems = values.map(v => ({
          id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'mock-uuid-' + Math.random().toString(36).substr(2, 9),
          created_at: new Date().toISOString(),
          created_on: new Date().toISOString(),
          ...v
        }));
        items.push(...newItems);
        if (typeof window !== 'undefined') {
          localStorage.setItem(key, JSON.stringify(items));
        }
        return onfulfilled({ data: newItems, error: null });
      }
    };
  }

  update(updates: any) {
    return {
      eq: (column: string, value: any) => {
        return {
          select: () => {
            return {
              single: async () => {
                const key = `crm_mock_${this.table}`;
                let items: any[] = [];
                if (typeof window !== 'undefined') {
                  items = JSON.parse(localStorage.getItem(key) || '[]');
                }
                let updatedItem = null;
                items = items.map(item => {
                  if (String(item[column]) === String(value)) {
                    updatedItem = { ...item, ...updates };
                    return updatedItem;
                  }
                  return item;
                });
                if (typeof window !== 'undefined') {
                  localStorage.setItem(key, JSON.stringify(items));
                }
                return { data: updatedItem, error: null };
              }
            };
          },
          then: async (onfulfilled: any) => {
            const key = `crm_mock_${this.table}`;
            let items: any[] = [];
            if (typeof window !== 'undefined') {
              items = JSON.parse(localStorage.getItem(key) || '[]');
            }
            let updatedItem = null;
            items = items.map(item => {
              if (String(item[column]) === String(value)) {
                updatedItem = { ...item, ...updates };
                return updatedItem;
              }
              return item;
            });
            if (typeof window !== 'undefined') {
              localStorage.setItem(key, JSON.stringify(items));
            }
            return onfulfilled({ data: updatedItem, error: null });
          }
        };
      }
    };
  }

  delete() {
    return {
      eq: (column: string, value: any) => {
        return {
          then: async (onfulfilled: any) => {
            const key = `crm_mock_${this.table}`;
            let items: any[] = [];
            if (typeof window !== 'undefined') {
              items = JSON.parse(localStorage.getItem(key) || '[]');
            }
            items = items.filter(item => String(item[column]) !== String(value));
            if (typeof window !== 'undefined') {
              localStorage.setItem(key, JSON.stringify(items));
            }
            return onfulfilled({ error: null });
          }
        };
      }
    };
  }
}

// Mock Auth
const mockAuth: any = {
  getSession: async () => {
    let user = null;
    if (typeof window !== 'undefined') {
      const activeUser = localStorage.getItem('crm_mock_user');
      if (activeUser) {
        user = JSON.parse(activeUser);
      } else {
        // Create a default session to bypass login
        user = {
          id: 'demo-user-id',
          email: 'demo@grahakk.com',
          user_metadata: {
            first_name: 'Demo',
            last_name: 'User',
            business_name: 'Demo Business',
            whatsapp_number: '9876543210',
            industry: 'Software',
            age_of_business: '2 years',
            team_size: '5-10',
            pincode: '400001'
          }
        };
        localStorage.setItem('crm_mock_user', JSON.stringify(user));
      }
    }
    return { data: { session: user ? { user, access_token: 'mock-token' } : null }, error: null };
  },
  
  signInWithPassword: async ({ email }: any) => {
    const user = {
      id: 'demo-user-id',
      email: email || 'demo@grahakk.com',
      user_metadata: {
        first_name: 'Demo',
        last_name: 'User',
        business_name: 'Demo Business',
        whatsapp_number: '9876543210',
        industry: 'Software',
        age_of_business: '2 years',
        team_size: '5-10',
        pincode: '400001'
      }
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem('crm_mock_user', JSON.stringify(user));
    }
    return { data: { user, session: { user, access_token: 'mock-token' } }, error: null };
  },

  signInWithOtp: async ({ email }: any) => {
    const user = {
      id: 'demo-user-id',
      email: email || 'demo@grahakk.com',
      user_metadata: {
        first_name: 'Demo',
        last_name: 'User',
        business_name: 'Demo Business'
      }
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem('crm_mock_user', JSON.stringify(user));
    }
    return { data: { user }, error: null };
  },

  signUp: async ({ email, options }: any) => {
    const user = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'mock-uuid-' + Math.random().toString(36).substr(2, 9),
      email,
      user_metadata: options?.data || {}
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem('crm_mock_user', JSON.stringify(user));
    }
    return { data: { user, session: { user, access_token: 'mock-token' } }, error: null };
  },

  signOut: async () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('crm_mock_user');
    }
    return { error: null };
  },

  onAuthStateChange: (callback: any) => {
    mockAuth.getSession().then(({ data }: any) => {
      callback('SIGNED_IN', data.session);
    });
    return {
      data: {
        subscription: {
          unsubscribe: () => {}
        }
      }
    };
  },

  resetPasswordForEmail: async () => {
    return { error: null };
  }
};

const wrappedAuth = new Proxy(realSupabase.auth, {
  get(target, prop) {
    if (prop === 'onAuthStateChange') {
      return function(callback: any) {
        if (isOffline) {
          return mockAuth.onAuthStateChange(callback);
        }
        try {
          const res = realSupabase.auth.onAuthStateChange(callback);
          return res;
        } catch (err) {
          console.warn('[CRM Supabase Fallback] auth.onAuthStateChange failed. Switching to Mock Auth.');
          isOffline = true;
          if (typeof window !== 'undefined') {
            localStorage.setItem('crm_supabase_offline', 'true');
          }
          return mockAuth.onAuthStateChange(callback);
        }
      };
    }

    const value = Reflect.get(target, prop);
    if (typeof value === 'function') {
      return async function(...args: any[]) {
        if (isOffline) {
          return mockAuth[prop](...args);
        }
        try {
          const result = await value.apply(target, args);
          if (result && result.error && (result.error.message?.includes('fetch failed') || result.error.status === 0)) {
            throw result.error;
          }
          return result;
        } catch (err) {
          console.warn(`[CRM Supabase Fallback] Auth.${String(prop)} failed. Switching to Mock Auth.`);
          isOffline = true;
          if (typeof window !== 'undefined') {
            localStorage.setItem('crm_supabase_offline', 'true');
          }
          return mockAuth[prop](...args);
        }
      };
    }
    return value;
  }
});

// Full Transparent proxy client
export const supabase: any = new Proxy(realSupabase, {
  get(target, prop, receiver) {
    if (prop === 'auth') return wrappedAuth;

    if (isOffline) {
      if (prop === 'from') return (table: string) => new MockBuilder(table);
    }
    
    const value = Reflect.get(target, prop, receiver);
    
    if (prop === 'from') {
      return (table: string) => {
        const queryBuilder = value.call(target, table);
        return new Proxy(queryBuilder, {
          get(qTarget, qProp) {
            const qVal = Reflect.get(qTarget, qProp);
            if (typeof qVal === 'function') {
              return function(...args: any[]) {
                const result = qVal.apply(qTarget, args);
                
                if (result && typeof result.then === 'function') {
                  return new Proxy(result, {
                    get(rTarget, rProp) {
                      if (rProp === 'then') {
                        return function(onfulfilled: any) {
                          return rTarget.then(
                            (res: any) => {
                              if (res && res.error && (res.error.message?.includes('fetch failed') || res.error.message?.includes('ENOTFOUND') || res.status === 0)) {
                                console.warn('[CRM Supabase Fallback] Query failed. Switching to Local Mock Database.');
                                isOffline = true;
                                if (typeof window !== 'undefined') {
                                  localStorage.setItem('crm_supabase_offline', 'true');
                                }
                                return new MockBuilder(table).select().then(onfulfilled);
                              }
                              return onfulfilled(res);
                            },
                            () => {
                              console.warn('[CRM Supabase Fallback] Query rejected. Switching to Local Mock Database.');
                              isOffline = true;
                              if (typeof window !== 'undefined') {
                                  localStorage.setItem('crm_supabase_offline', 'true');
                              }
                              return new MockBuilder(table).select().then(onfulfilled);
                            }
                          );
                        };
                      }
                      return Reflect.get(rTarget, rProp);
                    }
                  });
                }
                return result;
              };
            }
            return qVal;
          }
        });
      };
    }
    
    return value;
  }
});

