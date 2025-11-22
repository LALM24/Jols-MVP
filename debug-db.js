#!/usr/bin/env node

/**
 * Debug script to check if user profile data is being saved correctly
 * Run this after completing onboarding to verify the database state
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env file');
  console.error('EXPO_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✓' : '✗');
  console.error('SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '✓' : '✗');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkDatabase() {
  console.log('\n📊 Checking Supabase Database...\n');

  try {
    // Get the current authenticated user (if any)
    const { data: { user }, error: authError } = await supabase.auth.admin.listUsers();

    if (authError) {
      console.error('❌ Error fetching auth users:', authError);
    } else {
      console.log(`✓ Found ${user?.length || 0} auth users`);

      if (user && user.length > 0) {
        console.log('\n📝 Recent users:\n');
        user.slice(-5).forEach(u => {
          console.log(`  ID: ${u.id}`);
          console.log(`  Email: ${u.email}`);
          console.log(`  Created: ${u.created_at}`);
          console.log('');
        });
      }
    }

    // Get all users from the users table
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    if (usersError) {
      console.error('❌ Error fetching users from table:', usersError);
      console.error('   This might indicate RLS policy issues');
    } else {
      console.log('📋 Last 5 users in database:\n');
      if (!users || users.length === 0) {
        console.log('  (No users found)');
      } else {
        users.forEach((user, idx) => {
          console.log(`  User ${idx + 1}:`);
          console.log(`    ID: ${user.id}`);
          console.log(`    Email: ${user.email}`);
          console.log(`    Username: ${user.username}`);
          console.log(`    Age: ${user.age || 'not set'}`);
          console.log(`    Bio: ${user.bio || 'not set'}`);
          console.log(`    Profile Completion: ${user.profile_completion_percent || 0}%`);
          console.log(`    Location: ${user.location ? 'set' : 'not set'}`);
          console.log(`    Interests: ${user.interests?.length || 0} selected`);
          console.log('');
        });
      }
    }

    // Check the profile-pics storage bucket
    const { data: files, error: storageError } = await supabase
      .storage
      .from('profile-pics')
      .list('', { limit: 5 });

    if (storageError) {
      console.error('❌ Error checking profile-pics storage:', storageError);
    } else {
      console.log('📸 Profile pictures uploaded:\n');
      if (!files || files.length === 0) {
        console.log('  (No files found)');
      } else {
        files.forEach(file => {
          console.log(`  - ${file.name} (${file.metadata?.size || '?'} bytes)`);
        });
      }
    }

  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

checkDatabase();
