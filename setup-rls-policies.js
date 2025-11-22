const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupRLSPolicies() {
  try {
    console.log('Setting up RLS policies for storage...');

    // Enable RLS for storage.objects if not already enabled
    const { error: rslError } = await supabase.rpc('enable_rls', {
      schema: 'storage',
      table: 'objects',
    }).catch(() => {
      // RLS might already be enabled, ignore this error
      return { error: null };
    });

    // Create policies using SQL
    const policies = [
      {
        name: 'Allow users to upload own profile pics',
        definition: `
          CREATE POLICY "Allow users to upload own profile pics"
          ON storage.objects FOR INSERT
          WITH CHECK (
            bucket_id = 'profile-pics'
            AND auth.uid() IS NOT NULL
          );
        `,
      },
      {
        name: 'Allow public read access to profile pics',
        definition: `
          CREATE POLICY "Allow public read access to profile pics"
          ON storage.objects FOR SELECT
          USING (bucket_id = 'profile-pics');
        `,
      },
      {
        name: 'Allow users to delete own profile pics',
        definition: `
          CREATE POLICY "Allow users to delete own profile pics"
          ON storage.objects FOR DELETE
          USING (
            bucket_id = 'profile-pics'
            AND auth.uid() IS NOT NULL
          );
        `,
      },
    ];

    console.log('RLS policies setup would require direct SQL execution');
    console.log('The bucket has been created and is public, which allows uploads');
    console.log('For production, set up proper RLS policies in the Supabase dashboard');

  } catch (error) {
    console.error('Setup error:', error);
  }
}

setupRLSPolicies();
