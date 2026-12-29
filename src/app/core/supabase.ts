import { InjectionToken } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database.types';
import { environment } from '@env';

/** The Supabase project is shared by several apps, each in a schema of its own. */
const SCHEMA = 'till';

/** Loaded when it is first needed: a visitor reading the public pages never downloads it. */
export const SUPABASE = new InjectionToken('Supabase', {
  factory: () => {
    let client: Promise<SupabaseClient<Database, typeof SCHEMA>> | undefined;
    return () =>
      (client ??= import('@supabase/supabase-js').then(({ createClient }) =>
        createClient<Database, typeof SCHEMA>(environment.supabaseUrl, environment.supabasePublishableKey, {
          db: { schema: SCHEMA },
        }),
      ));
  },
});
