# Google OAuth Setup Guide

Follow these steps to enable Google OAuth authentication in your Feedback Board application.

## Step 1: Configure Google OAuth in Supabase

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Providers**
3. Find **Google** in the list of providers
4. Toggle **Enable Sign in with Google**

## Step 2: Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Select **Web application** as the application type
6. Configure the OAuth consent screen if prompted

## Step 3: Configure Authorized Redirect URIs

Add the following redirect URIs:

**For Development:**
```
http://localhost:3000/auth/callback
```

**For Production:**
```
https://your-domain.com/auth/callback
```

**Supabase Callback URL:**
```
https://pneeskkvulesikgsqoia.supabase.co/auth/v1/callback
```

## Step 4: Add Credentials to Supabase

1. Copy the **Client ID** and **Client Secret** from Google Cloud Console
2. Go back to Supabase → **Authentication** → **Providers** → **Google**
3. Paste the **Client ID** in the appropriate field
4. Paste the **Client Secret** in the appropriate field
5. Click **Save**

## Step 5: Test the Integration

1. Run your application: `npm run dev`
2. Navigate to the login page
3. Click **Continue with Google**
4. You should be redirected to Google's OAuth consent screen
5. After authorization, you'll be redirected back to your application

## Troubleshooting

### Error: redirect_uri_mismatch
- Make sure the redirect URI in Google Cloud Console exactly matches the one used in your application
- Check for trailing slashes and protocol (http vs https)

### Error: invalid_client
- Verify that the Client ID and Client Secret are correctly copied
- Make sure there are no extra spaces or characters

### User not created in profiles table
- Check that the database trigger `on_auth_user_created` is properly set up
- Verify that the user's metadata includes username and full_name

## Additional Configuration

### Customize OAuth Scopes

By default, the application requests basic profile information. To request additional scopes:

```typescript
const { error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: `${window.location.origin}/auth/callback`,
    scopes: 'email profile', // Add more scopes as needed
  },
})
```

### Handle OAuth Errors

The application includes error handling for OAuth failures. Check the browser console for detailed error messages.

## Security Notes

- Never commit your Google OAuth credentials to version control
- Use environment variables for sensitive data in production
- Regularly rotate your OAuth credentials
- Monitor OAuth usage in Google Cloud Console
- Enable 2FA for your Google Cloud account

## Support

For more information, refer to:
- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
