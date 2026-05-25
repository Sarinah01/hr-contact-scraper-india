const fetch = require('node-fetch');

exports.handler = async (event, context) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  // Get API key from environment variable
  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  
  if (!ANTHROPIC_API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Anthropic API key not configured' })
    };
  }

  try {
    const { domains, roles, sizes, cities, maxResults, source } = JSON.parse(event.body);

    const cityStr = cities.length ? cities.join(', ') : 'pan-India';
    const srcHint = source === 'linkedin'
      ? `LinkedIn public profiles, LinkedIn company pages for HR professionals`
      : `Google search, company career pages, professional directories, Naukri, LinkedIn public pages`;

    const prompt = `You are an expert HR lead generation specialist for India. Use multiple web searches to find real, publicly available HR contact details — especially EMAIL ADDRESSES and PHONE NUMBERS.

SEARCH CRITERIA:
- Domains: ${domains.join(', ')}
- Target Roles: ${roles.join(', ')}
- Company Sizes: ${sizes.length ? sizes.join(', ') : 'all sizes'}
- Cities in India: ${cityStr}
- Source: ${srcHint}
- Results needed: ${maxResults}

MANDATORY SEARCH STEPS — do ALL of these:
1. Search: site:linkedin.com/in "${roles[0] || 'HR Manager'}" "${domains[0]}" India
2. Search: "${domains[0]}" company India HR contact email "@gmail.com OR @company.com"
3. Search: "${domains[0]}" India "talent acquisition" OR "recruiter" contact email phone
4. Search: site:naukri.com OR site:indeed.co.in HR "${domains[0]}" India recruiter email
5. Search: "${domains[0]}" India "hr@" OR "careers@" OR "recruit@" company contact
6. For any company found, search: "[company name] HR contact email India"

CRITICAL — for each contact you MUST try to find:
- EMAIL: Look for patterns like hr@company.com, firstname@company.com, careers@company.com, talent@company.com. Check company About/Contact/Careers pages.
- PHONE: Indian mobile numbers (+91 XXXXX XXXXX) or landlines. Check company websites, directories like Justdial, IndiaMART, Sulekha.
- If email not on LinkedIn, try: firstname.lastname@[companydomain].com format

Return EXACTLY ${maxResults} contacts. Use null only if genuinely not findable after searching.

OUTPUT: Respond ONLY with a raw JSON array — NO markdown, NO backticks, NO explanation, NO text before or after the array.

[
  {
    "name": "Full Name",
    "role": "Exact Job Title",
    "company": "Company Name",
    "email": "hr@company.com",
    "phone": "+91XXXXXXXXXX",
    "linkedin": "https://linkedin.com/in/handle",
    "city": "Mumbai",
    "company_url": "https://company.com",
    "domain": "${domains[0]}"
  }
]`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 6000,
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (data.error) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: data.error.message || JSON.stringify(data.error) })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    };

  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message || 'Internal server error' })
    };
  }
};