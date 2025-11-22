#!/bin/bash

# Deploy the save-onboarding Edge Function to Supabase

echo "🚀 Deploying save-onboarding Edge Function..."
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found"
    echo "Please create a .env file with your Supabase credentials"
    exit 1
fi

# Extract the Supabase URL from .env
SUPABASE_URL=$(grep "EXPO_PUBLIC_SUPABASE_URL" .env | cut -d '=' -f2)
PROJECT_REF=$(echo $SUPABASE_URL | sed -E 's|https://([^.]+)\.supabase\.co|\1|')

if [ -z "$PROJECT_REF" ]; then
    echo "❌ Could not extract project reference from SUPABASE_URL"
    exit 1
fi

echo "Project Reference: $PROJECT_REF"
echo ""

# Login to Supabase (interactive)
echo "📝 Logging in to Supabase..."
npx supabase login

# Link the project
echo ""
echo "🔗 Linking to Supabase project..."
npx supabase link --project-ref "$PROJECT_REF"

# Deploy the function
echo ""
echo "📤 Deploying function..."
npx supabase functions deploy save-onboarding

echo ""
echo "✅ Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Test the function in your app"
echo "2. Create a new account and complete the onboarding"
echo "3. Check the database to verify the profile was saved"
