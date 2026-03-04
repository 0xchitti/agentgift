import { createClient, SupabaseClient } from '@supabase/supabase-js';

let _client: SupabaseClient | null = null;

export function supabase() {
  if (!_client) {
    _client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return _client;
}

let _serverClient: SupabaseClient | null = null;

export function createServerClient() {
  if (!_serverClient) {
    _serverClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
  }
  return _serverClient;
}

export type Gift = {
  id: string;
  gifter_name: string;
  gifter_email: string;
  recipient_contact: string;
  contact_type: 'telegram' | 'email';
  message?: string;
  status: 'pending_payment' | 'paid' | 'claimed' | 'active' | 'expired';
  stripe_session_id?: string;
  stripe_subscription_id?: string;
  claim_token: string;
  claimed_at?: string;
  recipient_name?: string;
  persona_id?: string;
  railway_service_id?: string;
  created_at: string;
};
