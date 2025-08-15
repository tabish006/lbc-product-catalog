# Deployment Guide

This guide will walk you through deploying your LBC Product Catalog application to Vercel.

## 🚀 Prerequisites

- GitHub account
- Vercel account (free tier available)
- Supabase project set up and configured
- Environment variables ready

## 📋 Pre-Deployment Checklist

Before deploying, ensure you have:

1. ✅ **Supabase Project Created**
   - Database tables set up
   - Storage bucket configured
   - RLS policies enabled
   - Admin user created

2. ✅ **Environment Variables Ready**
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

3. ✅ **Code Pushed to GitHub**
   - All files committed
   - Repository is public or you have Vercel Pro

## 🚀 Deploy to Vercel

### Step 1: Connect to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Select the repository containing your LBC Product Catalog

### Step 2: Configure Project

1. **Project Name**: Choose a name for your project (e.g., `lbc-catalog`)
2. **Framework Preset**: Vercel should auto-detect Next.js
3. **Root Directory**: Leave as `./` (root of repository)
4. **Build Command**: Leave as default (`npm run build`)
5. **Output Directory**: Leave as default (`.next`)
6. **Install Command**: Leave as default (`npm install`)

### Step 3: Environment Variables

Add your environment variables in Vercel:

1. Click "Environment Variables"
2. Add each variable:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

3. Set the environment to "Production" for all variables
4. Click "Save"

### Step 4: Deploy

1. Click "Deploy"
2. Wait for the build to complete (usually 2-5 minutes)
3. Your app will be live at the provided URL

## 🔧 Post-Deployment Configuration

### Step 1: Verify Deployment

1. Visit your deployed URL
2. Test the public product catalog
3. Test admin login functionality
4. Verify image uploads work

### Step 2: Custom Domain (Optional)

1. In Vercel dashboard, go to "Settings" > "Domains"
2. Add your custom domain
3. Follow DNS configuration instructions
4. Wait for DNS propagation (up to 48 hours)

### Step 3: Environment Variables for Preview Deployments

If you want preview deployments to work:

1. Go to "Settings" > "Environment Variables"
2. Add the same variables but set environment to "Preview" as well

## 🔒 Security Considerations

### Supabase RLS Policies

Ensure your Row Level Security policies are properly configured:

```sql
-- Verify these policies exist and are enabled
SELECT * FROM pg_policies WHERE tablename = 'products';
SELECT * FROM pg_policies WHERE tablename = 'categories';
```

### Storage Policies

Verify storage bucket policies:

```sql
-- Check storage policies
SELECT * FROM storage.policies WHERE bucket_id = 'product-images';
```

### CORS Configuration

If you encounter CORS issues:

1. Go to Supabase Dashboard > Settings > API
2. Add your Vercel domain to "Additional Allowed Origins"
3. Format: `https://your-domain.vercel.app`

## 📱 Testing Your Deployment

### Public Features

- [ ] Product catalog loads correctly
- [ ] Category filtering works
- [ ] Search functionality works
- [ ] Infinite scroll/pagination works
- [ ] Responsive design on mobile/tablet

### Admin Features

- [ ] Admin login works
- [ ] Product management (add/edit/delete)
- [ ] Category management
- [ ] Image uploads work
- [ ] Admin routes are protected

### Performance

- [ ] Page load times are reasonable
- [ ] Images load correctly
- [ ] No console errors
- [ ] Mobile performance is good

## 🐛 Troubleshooting

### Common Deployment Issues

1. **Build Failures**
   - Check build logs in Vercel
   - Verify all dependencies are in `package.json`
   - Check for TypeScript errors

2. **Environment Variable Issues**
   - Verify variables are set correctly
   - Check variable names match exactly
   - Ensure variables are set to "Production" environment

3. **Supabase Connection Issues**
   - Verify your Supabase project is active
   - Check API keys are correct
   - Ensure RLS policies are enabled

4. **Image Upload Issues**
   - Verify storage bucket exists
   - Check storage policies
   - Ensure bucket is public

### Getting Help

- Check Vercel build logs
- Verify Supabase dashboard
- Check browser console for errors
- Review environment variable configuration

## 🔄 Continuous Deployment

### Automatic Deployments

Vercel automatically deploys when you:

1. Push to `main` branch → Production deployment
2. Create a pull request → Preview deployment
3. Push to any branch → Preview deployment

### Manual Deployments

To manually trigger a deployment:

1. Go to Vercel dashboard
2. Click "Redeploy" on your project
3. Choose deployment type (Production/Preview)

## 📊 Monitoring

### Vercel Analytics

Enable Vercel Analytics for:

- Page view tracking
- Performance monitoring
- Error tracking
- User behavior insights

### Supabase Monitoring

Monitor your Supabase project:

- Database performance
- Storage usage
- Authentication metrics
- API usage

## 🎉 Congratulations!

Your LBC Product Catalog is now live! 

### Next Steps

1. **Test thoroughly** on different devices
2. **Monitor performance** and user experience
3. **Set up monitoring** and analytics
4. **Consider custom domain** for branding
5. **Plan for scaling** as your catalog grows

### Support

If you need help:

- Check the [README.md](README.md) for setup instructions
- Review [Supabase documentation](https://supabase.com/docs)
- Check [Vercel documentation](https://vercel.com/docs)
- Review deployment logs for specific errors

---

**Happy deploying! 🚀** 