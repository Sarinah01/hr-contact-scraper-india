# HR Contact Scraper — India

A web-based HR contact scraper for Indian companies using Anthropic Claude with web search capabilities.

## Project Structure

```
├── public/
│   └── index.html          # Frontend UI
├── netlify/
│   └── functions/
│       └── scrape.js       # Serverless function for API calls
├── netlify.toml            # Netlify configuration
├── package.json            # Node.js dependencies
└── README.md               # This file
```

## Deployment to Netlify

### Prerequisites
1. **Anthropic API Key** - Get it from [Anthropic Console](https://console.anthropic.com/)
2. **Netlify Account** - Sign up at [Netlify](https://app.netlify.com/)
3. **Git** installed on your machine

### Step-by-Step Deployment

#### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/hr-contact-scraper-india.git
git push -u origin main
```

#### 2. Deploy to Netlify
1. Go to [Netlify Dashboard](https://app.netlify.com/)
2. Click "Add new site" → "Import an existing project"
3. Connect your GitHub repository
4. In "Environment variables" section, add:
   - **Key**: `ANTHROPIC_API_KEY`
   - **Value**: Your Anthropic API key
5. Click "Deploy site"

#### 3. Alternative: Deploy via Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```

### Local Development
```bash
# Install dependencies
npm install

# Run locally
netlify dev
```

## How It Works

1. User selects domains, roles, cities, and company sizes
2. Frontend sends request to `/api/scrape` serverless function
3. Function calls Anthropic Claude API with web search tool
4. Results are parsed and displayed in the UI
5. Users can export results as CSV or JSON

## Features

- **Multi-domain support**: AML KYC, STOM, Power BI, Compliance, etc.
- **Indian city targeting**: Mumbai, Bangalore, Delhi NCR, Hyderabad, Pune, etc.
- **Company size filtering**: Startup, Mid-size, Enterprise, MNC
- **Dual source scraping**: Google or LinkedIn
- **Export options**: CSV and JSON formats

## API Endpoint

The serverless function is available at:
- **Production**: `https://your-site.netlify.app/api/scrape`
- **Local**: `http://localhost:8888/api/scrape`

## Notes

- The Anthropic API key is stored securely as an environment variable
- Web search is performed server-side to avoid CORS issues
- Results include email addresses and phone numbers when publicly available