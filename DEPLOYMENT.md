# Deployment Guide

This guide will help you deploy your Feedback Board application to production.

## Prerequisites

- A Supabase project (already configured)
- A Vercel account (recommended) or any Node.js hosting platform
- Domain name (optional)

## Option 1: Deploy to Vercel (Recommended)

### Step 1: Prepare Your Repository

1. Push your code to GitHub, GitLab, or Bitbucket:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

### Step 2: Connect to Vercel

1. Go to [Vercel](https://vercel.com)
2. Click **Add New Project**
3. Import your repository
4. Configure your project:
   - **Framework Preset**: Next.js
   - **Root Directory**: ./
   - **Build Command**: `npm run build`
   - **Output Directory**: .next

### Step 3: Add Environment Variables

In Vercel project settings, add the following environment variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://pneeskkvulesikgsqoia.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBuZWVza2t2dWxlc2lrZ3Nxb2lhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5Njk0NzQsImV4cCI6MjA5MDU0NTQ3NH0.hr_zWdG8S03qz74--gL9IzTcHw8qOmIH9fS7NYZeznM
```

### Step 4: Deploy

1. Click **Deploy**
2. Wait for the build to complete
3. Your application will be live at `https://your-project.vercel.app`

### Step 5: Update OAuth Redirect URLs

1. Go to Google Cloud Console
2. Add your Vercel URL to authorized redirect URIs:
   ```
   https://your-project.vercel.app/auth/callback
   ```

3. Update Supabase Auth settings:
   - Go to **Authentication** → **URL Configuration**
   - Add your Vercel URL to **Site URL**
   - Add to **Redirect URLs**

## Option 2: Deploy to Other Platforms

### Netlify

1. Connect your repository to Netlify
2. Build command: `npm run build`
3. Publish directory: `.next`
4. Add environment variables
5. Deploy

### Railway

1. Create a new project on Railway
2. Connect your GitHub repository
3. Add environment variables
4. Railway will auto-detect Next.js and deploy

### Self-Hosted (VPS)

1. Install Node.js 18+ on your server
2. Clone your repository
3. Install dependencies: `npm install`
4. Build the application: `npm run build`
5. Start the server: `npm start`
6. Use PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start npm --name "feedback-board" -- start
   pm2 save
   pm2 startup
   ```

## Post-Deployment Checklist

- [ ] Test authentication (email/password and Google OAuth)
- [ ] Create a test post with attachment
- [ ] Edit and delete a post
- [ ] Test on mobile devices
- [ ] Check browser console for errors
- [ ] Verify RLS policies are working (try accessing other users' posts)
- [ ] Test file upload limits (5MB)
- [ ] Check that attachments are properly deleted when posts are deleted
- [ ] Monitor Supabase usage and quotas

## Custom Domain Setup

### Vercel

1. Go to your project settings
2. Navigate to **Domains**
3. Add your custom domain
4. Update DNS records as instructed
5. Wait for DNS propagation (can take up to 48 hours)

### Update OAuth Settings

After adding a custom domain, update:
1. Google OAuth redirect URIs
2. Supabase Auth URLs

## Performance Optimization

### Enable Caching

Add caching headers in `next.config.ts`:

```typescript
const nextConfig = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
    ]
  },
}
```

### Image Optimization

Images are automatically optimized by Next.js. For Supabase Storage images, consider using Next.js Image component:

```tsx
import Image from 'next/image'

<Image
  src={post.attachment_url}
  alt="Attachment"
  width={800}
  height={600}
  className="rounded-lg"
/>
```

## Monitoring and Analytics

### Vercel Analytics

Enable Vercel Analytics in your project settings for:
- Page views
- Performance metrics
- User insights

### Supabase Monitoring

Monitor your Supabase project:
- Database usage
- Storage usage
- API requests
- Active users

## Security Considerations

1. **Environment Variables**: Never commit `.env.local` to version control
2. **RLS Policies**: Verify all policies are properly configured
3. **CORS**: Configure allowed origins in Supabase
4. **Rate Limiting**: Consider implementing rate limiting for API routes
5. **Content Security Policy**: Add CSP headers for additional security

## Troubleshooting

### Build Fails

- Check Node.js version (must be 18+)
- Verify all dependencies are installed
- Check for TypeScript errors: `npm run build`

### Authentication Issues

- Verify environment variables are set correctly
- Check OAuth redirect URLs
- Ensure Supabase project is not paused

### Database Connection Issues

- Check Supabase project status
- Verify API keys are correct
- Check network connectivity

## Rollback Strategy

If you need to rollback:

1. **Vercel**: Go to Deployments → Select previous deployment → Promote to Production
2. **Database**: Supabase provides point-in-time recovery (paid plans)
3. **Code**: Revert to previous Git commit and redeploy

## Support

For deployment issues:
- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Supabase Documentation](https://supabase.com/docs)
