import { createClient } from '@supabase/supabase-js';

let _client = null;

function build() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;
  if (!url || !key || url.includes('xxxx')) {
    throw new Error('SUPABASE_URL y SUPABASE_KEY no configurados en .env');
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export const supabase = new Proxy({}, {
  get(_t, prop) {
    if (!_client) _client = build();
    return _client[prop];
  }
});
