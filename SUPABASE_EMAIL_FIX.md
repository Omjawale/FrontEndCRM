# Fix Registration Errors - Disable Email Confirmation

## The Problem
Supabase has **email confirmation enabled by default**, which causes these errors:
1. "For security purposes, you can only request this after 5 seconds"
2. "email rate limit exceeded"
3. Users can't log in immediately after registration

## The Solution
Disable email confirmation in your Supabase project settings.

## Steps to Fix

1. **Go to your Supabase Dashboard**
   - Open: https://supabase.com/dashboard/project/yhxgdpzwnlmndxruwszp

2. **Navigate to Authentication Settings**
   - Click on "Authentication" in the left sidebar
   - Click on "Providers"
   - Click on "Email" provider

3. **Disable Email Confirmation**
   - Find the setting "Confirm email"
   - **Turn it OFF** (disable it)
   - Click "Save"

4. **Alternative: Enable Auto-Confirm (Recommended for Development)**
   - Go to "Authentication" → "Settings"
   - Scroll to "Email Auth"
   - Enable "Enable email confirmations" = OFF
   
   OR
   
   - In SQL Editor, run:
   ```sql
   UPDATE auth.users SET email_confirmed_at = NOW() WHERE email_confirmed_at IS NULL;
   ```

## After Making This Change

1. Try registering a new user with a fresh email
2. You should be logged in immediately after registration
3. No email confirmation required

## For Production
For production, you should:
- Keep email confirmation enabled
- Set up proper email templates in Supabase
- Handle the confirmation flow in your app
