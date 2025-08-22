# Azure Web App Deployment Guide

This guide explains how to deploy the ABFI Platform to Azure Web App using GitHub Actions.

## Prerequisites

1. **Azure Web App**: Create an Azure Web App resource in your Azure portal
2. **Publish Profile**: Download the publish profile from your Azure Web App
3. **GitHub Secrets**: Configure the required secrets in your GitHub repository

## Setup Instructions

### 1. Create Azure Web App

1. Go to [Azure Portal](https://portal.azure.com)
2. Create a new **Web App** resource
3. Choose **Node.js 20** as the runtime stack
4. Select your preferred region and pricing tier

### 2. Configure GitHub Secrets

Add these secrets to your GitHub repository settings:

- `AZURE_WEBAPP_PUBLISH_PROFILE`: The publish profile content from Azure

To get the publish profile:
1. Go to your Azure Web App in the portal
2. Click **Get publish profile** in the Overview section
3. Copy the entire XML content
4. Add it as a GitHub secret

### 3. Update Workflow Configuration

Edit `.github/workflows/azure-deploy.yml` and update:

```yaml
env:
  AZURE_WEBAPP_NAME: your-actual-app-name  # Replace with your Azure Web App name
```

### 4. Environment Variables

Configure these environment variables in your Azure Web App settings:

**Application Settings:**
- `NODE_ENV`: production
- `VITE_ENABLE_ADVANCED_LAYERS`: true
- `VITE_ENABLE_VESSEL_TRACKING`: true
- `VITE_ENABLE_HOTSPOTS`: true
- `VITE_ENABLE_USER_REPORTS`: true
- `VITE_ENABLE_HOME_PORT_CENTERING`: true
- `VITE_ENABLE_ARCGIS_FEATURESERVER`: true

**Database & API Settings:**
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_ANON_KEY`: Your Supabase anonymous key
- `NEXT_PUBLIC_SUPABASE_URL`: Same as SUPABASE_URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Same as SUPABASE_ANON_KEY

## Deployment Process

1. **Automatic Deployment**: Push to `main` branch triggers deployment
2. **Manual Deployment**: Use "Run workflow" button in GitHub Actions
3. **Build Process**: 
   - Install dependencies for frontend and backend
   - Run linting and tests
   - Build both frontend and backend
   - Upload artifacts
   - Deploy to Azure Web App

## Monitoring

- Check deployment status in GitHub Actions tab
- Monitor application logs in Azure Portal
- Use Application Insights for performance monitoring

## Troubleshooting

**Common Issues:**

1. **Build Failures**: Check Node.js version compatibility
2. **Missing Dependencies**: Ensure package.json includes all dependencies
3. **Environment Variables**: Verify all required env vars are set in Azure
4. **Startup Command**: Azure may need a custom startup command for Node.js apps

**Custom Startup Command (if needed):**
```bash
npm start
```

## Scaling and Performance

- **Scale Up**: Increase CPU/RAM in Azure Web App settings
- **Scale Out**: Enable auto-scaling based on metrics
- **CDN**: Use Azure CDN for static assets
- **Database**: Consider Azure Database for PostgreSQL for production

## Security

- Enable HTTPS only in Azure Web App settings
- Configure custom domains and SSL certificates
- Set up Azure Active Directory authentication if needed
- Review and configure CORS settings

## Cost Optimization

- Use appropriate pricing tier for your needs
- Enable auto-scaling to handle traffic spikes
- Monitor usage with Azure Cost Management
- Consider using Azure DevTest pricing for non-production environments