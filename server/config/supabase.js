// =============================================================
//  Supabase client (service role) – used for Storage access
//  NOTE: the service role key bypasses RLS. Server-side only!
// =============================================================
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,               // https://kmsktvqbdvtrxibtooxr.supabase.co
  process.env.SUPABASE_SERVICE_ROLE_KEY   // secret – never send to the browser
);

// Bucket names used across the app
const BUCKETS = {
  covers: 'covers', // PUBLIC bucket for cover images
  pdfs:   'pdfs',   // PRIVATE bucket for book PDFs
};

module.exports = { supabase, BUCKETS };
