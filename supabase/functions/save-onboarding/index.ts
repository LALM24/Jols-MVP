import { createClient } from 'supabase';

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*' } });
  }

  try {
    const { userId, profilePicUrl, bio, location, interests, age } = await req.json();

    console.log('Saving onboarding data:', { userId, profilePicUrl, bio, location, interests, age });

    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'Missing userId' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // Create Supabase admin client using service role key
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseKey) {
      console.error('Missing Supabase environment variables');
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Calculate completion percentage
    let completionPercent = 0;
    if (profilePicUrl) completionPercent += 20;
    if (bio) completionPercent += 15;
    if (location) completionPercent += 25;
    if (interests && interests.length >= 3) completionPercent += 20;
    if (age && age >= 18) completionPercent += 20;

    // Prepare location value
    let locationValue = null;
    if (location && location.latitude && location.longitude) {
      locationValue = `POINT(${location.longitude} ${location.latitude})`;
    }

    // Update or create user record
    const { data, error } = await supabase
      .from('users')
      .upsert(
        [
          {
            id: userId,
            profile_pic_url: profilePicUrl || null,
            bio: bio || null,
            location: locationValue,
            interests: interests && interests.length > 0 ? interests : null,
            age: age || null,
            profile_completion_percent: completionPercent,
            profile_completed: completionPercent >= 100,
            updated_at: new Date().toISOString(),
          },
        ],
        { onConflict: 'id' }
      )
      .select();

    if (error) {
      console.error('Database error:', error);
      return new Response(
        JSON.stringify({ error: error.message }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('Onboarding data saved:', data);

    return new Response(
      JSON.stringify({ success: true, completionPercent, data }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
});
