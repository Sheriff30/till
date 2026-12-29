/**
 * What the published app uses: the Supabase project's URL and publishable key, from Project Settings → API keys.
 * Both reach the browser, and both are made for that: Row Level Security is what protects the data.
 * Never put a secret (`service_role`) key here.
 */
export const environment = {
  supabaseUrl: 'https://sueetjpzykbepnwbkucw.supabase.co',
  supabasePublishableKey: 'sb_publishable_leF_-tDtaABqYyoykn1flQ_PPAbYLo3',
};
