import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'client' | 'freelancer';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  wallet_address: string | null;
  created_at: string;
  updated_at: string;
}

export interface Escrow {
  id: string;
  client_id: string;
  freelancer_wallet: string;
  freelancer_id: string | null;
  amount: number;
  project_name: string;
  project_description: string;
  status: 'locked' | 'pending_release' | 'released' | 'disputed';
  transaction_hash: string | null;
  created_at: string;
  released_at: string | null;
  updated_at: string;
}
