const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupStorage() {
  try {
    console.log('Setting up storage buckets...');

    // Create profile-pics bucket
    console.log('Creating profile-pics bucket...');
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();

    if (listError) {
      console.error('Error listing buckets:', listError);
    } else {
      console.log('Existing buckets:', buckets?.map(b => b.name));

      const profilePicsBucketExists = buckets?.some(b => b.name === 'profile-pics');

      if (!profilePicsBucketExists) {
        const { data: newBucket, error: createError } = await supabase.storage.createBucket('profile-pics', {
          public: true,
          allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
        });

        if (createError) {
          console.error('Error creating bucket:', createError);
        } else {
          console.log('Profile-pics bucket created successfully:', newBucket);
        }
      } else {
        console.log('profile-pics bucket already exists');
      }
    }

    // Create storage policies
    console.log('Setting up storage policies...');

    // Note: RLS policies for storage need to be created via SQL or Supabase dashboard
    // This is a limitation of the JavaScript SDK
    console.log('Storage bucket setup complete!');
    console.log('Note: Please ensure RLS policies are set up in the Supabase dashboard');

  } catch (error) {
    console.error('Setup error:', error);
    process.exit(1);
  }
}

setupStorage();
