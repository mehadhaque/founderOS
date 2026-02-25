export type FieldType = 'text' | 'textarea' | 'select' | 'number'

export interface InputField {
  key: string
  label: string
  type: FieldType
  placeholder: string
  required: boolean
  options?: string[]
  hint?: string
}

export interface ToolConfig {
  slug: string
  name: string
  category: string
  categorySlug: string
  icon: string
  description: string
  estimatedTime: string
  inputs: InputField[]
  buildPrompt: (inputs: Record<string, string>) => string
}

const JSON_INSTRUCTION = `
Return ONLY a valid JSON object — no markdown, no explanation, no code fences.
The JSON must follow this exact structure:
{
  "title": "string — the output title",
  "summary": "string — 1-2 sentence executive summary",
  "sections": [
    {
      "title": "Section Title",
      "type": "text" | "list" | "table" | "cards" | "email",
      "content": <see types below>
    }
  ]
}
Type details:
- "text":  content is a string
- "list":  content is string[]
- "table": content is { "headers": string[], "rows": string[][] }
- "cards": content is { "title": string, "body": string, "tags"?: string[] }[]
- "email": content is { "subject": string, "body": string }[]
`

export const CATEGORIES = [
  { name: 'Product & Validation', slug: 'product', icon: '🧪' },
  { name: 'GTM & Sales', slug: 'gtm', icon: '🚀' },
  { name: 'Pricing & Positioning', slug: 'pricing', icon: '💰' },
  { name: 'Content & SEO', slug: 'content', icon: '✍️' },
  { name: 'Metrics & Finance', slug: 'metrics', icon: '📊' },
  { name: 'Ops, Legal & Hiring', slug: 'ops', icon: '⚙️' },
]

export const tools: ToolConfig[] = [
  // ─── PRODUCT & VALIDATION ───────────────────────────────────────────────────
  {
    slug: 'ideal-customer-persona',
    name: 'Ideal Customer Persona 2.0',
    category: 'Product & Validation',
    categorySlug: 'product',
    icon: '👤',
    description: 'Generate deep, actionable customer personas with psychographics, pain points, and buying triggers.',
    estimatedTime: '~30 seconds',
    inputs: [
      { key: 'product_description', label: 'Product / Service Description', type: 'textarea', placeholder: 'Describe your product or service in 2-3 sentences...', required: true },
      { key: 'target_market', label: 'Who do you think your customers are?', type: 'text', placeholder: 'e.g. early-stage SaaS founders, marketing managers at SMBs', required: true },
      { key: 'problem_solved', label: 'What core problem do you solve?', type: 'textarea', placeholder: 'Describe the problem your product addresses...', required: true },
      { key: 'existing_customers', label: 'Describe any existing customers (optional)', type: 'textarea', placeholder: 'Any patterns you\'ve noticed about who buys from you...', required: false },
    ],
    buildPrompt: (i) => `You are a world-class customer research expert. Create 2-3 detailed Ideal Customer Personas.

Product: ${i.product_description}
Target market: ${i.target_market}
Problem solved: ${i.problem_solved}
${i.existing_customers ? `Existing customers: ${i.existing_customers}` : ''}

For each persona include: name, job title, age range, company size, top 3 pains, top 3 goals, buying objections, where to find them online, and the message that resonates with them most.

${JSON_INSTRUCTION}
Use "cards" sections for personas and a "list" section for quick action recommendations.`,
  },
  {
    slug: 'voice-of-customer',
    name: 'Voice of Customer Pain Finder',
    category: 'Product & Validation',
    categorySlug: 'product',
    icon: '🔍',
    description: 'Extract the exact language, pain themes, and emotional triggers from customer feedback.',
    estimatedTime: '~25 seconds',
    inputs: [
      { key: 'product_description', label: 'Product / Service', type: 'text', placeholder: 'What you sell', required: true },
      { key: 'customer_segment', label: 'Target Customer Segment', type: 'text', placeholder: 'e.g. freelance designers, HR managers', required: true },
      { key: 'reviews_or_feedback', label: 'Paste Customer Reviews / Feedback / Interviews', type: 'textarea', placeholder: 'Paste raw customer feedback, reviews, support tickets, or interview notes here...', required: true },
    ],
    buildPrompt: (i) => `You are a Voice of Customer (VoC) research expert. Analyse the following customer feedback for ${i.product_description} targeting ${i.customer_segment}.

Feedback:
${i.reviews_or_feedback}

Extract: top pain themes (with exact customer quotes), emotional language patterns, unmet desires, and copy/messaging recommendations.

${JSON_INSTRUCTION}
Use "cards" for pain themes (each card = one theme with quotes), "list" for messaging recommendations, and "text" for summary insights.`,
  },
  {
    slug: 'feature-prioritization',
    name: 'Feature Prioritization (RICE)',
    category: 'Product & Validation',
    categorySlug: 'product',
    icon: '🎯',
    description: 'Score and rank your feature backlog using the RICE framework (Reach, Impact, Confidence, Effort).',
    estimatedTime: '~30 seconds',
    inputs: [
      { key: 'product_name', label: 'Product Name', type: 'text', placeholder: 'Your product name', required: true },
      { key: 'features_list', label: 'Features / Ideas to Prioritize (one per line)', type: 'textarea', placeholder: 'User dashboard\nMobile app\nSlack integration\nAI recommendations\n...', required: true },
      { key: 'target_audience', label: 'Target Audience', type: 'text', placeholder: 'Who uses this product?', required: true },
      { key: 'business_goal', label: 'Main Business Goal Right Now', type: 'text', placeholder: 'e.g. reduce churn, increase signups, improve activation', required: true },
    ],
    buildPrompt: (i) => `You are a product strategy expert. Apply the RICE scoring framework to prioritize this feature backlog for ${i.product_name}.

Target audience: ${i.target_audience}
Business goal: ${i.business_goal}

Features to evaluate:
${i.features_list}

For each feature, estimate: Reach (1-10), Impact (1-3), Confidence (%, as decimal), Effort (person-weeks). Calculate RICE score = (Reach × Impact × Confidence) / Effort. Rank from highest to lowest.

${JSON_INSTRUCTION}
Use a "table" section with headers: Feature, Reach, Impact, Confidence, Effort, RICE Score, Priority. Add a "list" section with strategic recommendations.`,
  },
  {
    slug: 'problem-finding-research',
    name: 'Problem-Finding Market Research',
    category: 'Product & Validation',
    categorySlug: 'product',
    icon: '🔬',
    description: 'Uncover underserved problems and white-space opportunities in your market.',
    estimatedTime: '~35 seconds',
    inputs: [
      { key: 'industry', label: 'Industry / Market', type: 'text', placeholder: 'e.g. B2B SaaS, health & wellness, e-commerce', required: true },
      { key: 'target_audience', label: 'Target Audience', type: 'text', placeholder: 'Who are you building for?', required: true },
      { key: 'current_solutions', label: 'Existing Solutions in the Market', type: 'textarea', placeholder: 'List current tools/products/approaches customers use today...', required: true },
      { key: 'your_hypothesis', label: 'Your Problem Hypothesis (optional)', type: 'textarea', placeholder: 'What problem do you think exists that\'s not being solved well?', required: false },
    ],
    buildPrompt: (i) => `You are a market research expert specialising in problem discovery for startups.

Industry: ${i.industry}
Target audience: ${i.target_audience}
Current solutions: ${i.current_solutions}
${i.your_hypothesis ? `Founder hypothesis: ${i.your_hypothesis}` : ''}

Identify: top underserved problems, gaps in current solutions, emerging trends creating new pain points, and the most promising opportunity areas.

${JSON_INSTRUCTION}
Use "cards" for each problem opportunity area, "table" for gap analysis, and "list" for recommended next research steps.`,
  },
  {
    slug: 'signature-service',
    name: 'Signature Service Productization',
    category: 'Product & Validation',
    categorySlug: 'product',
    icon: '📦',
    description: 'Turn your expertise into a clearly scoped, packaged, and named signature service.',
    estimatedTime: '~30 seconds',
    inputs: [
      { key: 'service_description', label: 'What Service Do You Provide?', type: 'textarea', placeholder: 'Describe what you do for clients in detail...', required: true },
      { key: 'target_client', label: 'Target Client', type: 'text', placeholder: 'e.g. early-stage startups, e-commerce brands doing $1M-$5M', required: true },
      { key: 'delivery_method', label: 'How Is It Delivered?', type: 'text', placeholder: 'e.g. done-for-you, coaching calls, async, hybrid', required: true },
      { key: 'outcome_promise', label: 'What Outcome Do Clients Get?', type: 'textarea', placeholder: 'The tangible result a client walks away with...', required: true },
    ],
    buildPrompt: (i) => `You are a productized service expert. Transform this service offering into a compelling, clearly scoped signature service.

Service: ${i.service_description}
Target client: ${i.target_client}
Delivery: ${i.delivery_method}
Outcome: ${i.outcome_promise}

Create: a catchy service name, one-liner positioning statement, scope of work (what's included/excluded), delivery timeline, pricing structure suggestion, and a "who it's for / not for" section.

${JSON_INSTRUCTION}
Use "cards" for service tiers or options, "list" for deliverables/inclusions, and "text" for the positioning statement.`,
  },

  // ─── GTM & SALES ────────────────────────────────────────────────────────────
  {
    slug: 'elevator-pitch',
    name: 'Investor Pitch Elevator Script',
    category: 'GTM & Sales',
    categorySlug: 'gtm',
    icon: '🎤',
    description: 'Generate 30-second, 60-second, and 2-minute pitch scripts tailored to investors.',
    estimatedTime: '~25 seconds',
    inputs: [
      { key: 'company_name', label: 'Company Name', type: 'text', placeholder: 'Your startup name', required: true },
      { key: 'product_description', label: 'What You Do', type: 'textarea', placeholder: 'Describe your product and what problem it solves...', required: true },
      { key: 'target_market', label: 'Target Market', type: 'text', placeholder: 'e.g. SMB accountants, D2C fashion brands', required: true },
      { key: 'traction', label: 'Current Traction / Key Metrics', type: 'text', placeholder: 'e.g. $15k MRR, 200 paying customers, 40% MoM growth', required: false },
      { key: 'ask', label: 'What Are You Asking For?', type: 'text', placeholder: 'e.g. $500k pre-seed, introductions, partnerships', required: false },
    ],
    buildPrompt: (i) => `You are a pitch coach who has helped founders raise over $100M. Write three elevator pitch scripts for ${i.company_name}.

Product: ${i.product_description}
Market: ${i.target_market}
Traction: ${i.traction || 'Early stage'}
Ask: ${i.ask || 'Not specified'}

Create a 30-second version, a 60-second version, and a 2-minute version. Each should open with a hook, explain the problem/solution, mention traction, and end with the ask.

${JSON_INSTRUCTION}
Use "cards" — one card per pitch script (30s, 60s, 2min). Add a "list" section with pitch delivery tips.`,
  },
  {
    slug: 'partnership-pitch-email',
    name: 'Warm Partnership Pitch Email',
    category: 'GTM & Sales',
    categorySlug: 'gtm',
    icon: '🤝',
    description: 'Write a compelling partnership pitch email that gets responses from potential partners.',
    estimatedTime: '~20 seconds',
    inputs: [
      { key: 'my_company', label: 'Your Company / Product', type: 'text', placeholder: 'Your company name and what you do', required: true },
      { key: 'partner_company', label: 'Partner Company / Type', type: 'text', placeholder: 'Who you want to partner with', required: true },
      { key: 'partnership_value', label: 'Partnership Value Proposition', type: 'textarea', placeholder: 'Why would this partnership benefit both sides? What do you offer them?', required: true },
      { key: 'contact_name', label: 'Contact Name (optional)', type: 'text', placeholder: 'First name of the person you\'re emailing', required: false },
    ],
    buildPrompt: (i) => `You are an expert at writing partnership outreach emails with high response rates.

My company: ${i.my_company}
Potential partner: ${i.partner_company}
Partnership value: ${i.partnership_value}
Contact: ${i.contact_name || '[First Name]'}

Write 2 variations of a warm partnership pitch email — one short (5-7 sentences) and one medium length (3 short paragraphs). Each should feel personal, lead with value to them, and have a clear low-friction CTA.

${JSON_INSTRUCTION}
Use "email" type — each item has a subject and body. Add a "list" section with follow-up sequence tips.`,
  },
  {
    slug: 'cold-outreach',
    name: 'Personalized Cold Outreach Generator',
    category: 'GTM & Sales',
    categorySlug: 'gtm',
    icon: '📧',
    description: 'Generate a 3-email cold outreach sequence that converts without being spammy.',
    estimatedTime: '~30 seconds',
    inputs: [
      { key: 'product_description', label: 'Your Product / Service', type: 'textarea', placeholder: 'What you offer and the core value it provides...', required: true },
      { key: 'target_role', label: 'Target\'s Job Title / Role', type: 'text', placeholder: 'e.g. Head of Marketing, Founder, VP of Sales', required: true },
      { key: 'target_company_type', label: 'Target Company Type', type: 'text', placeholder: 'e.g. Series A SaaS companies, agencies with 10-50 employees', required: true },
      { key: 'pain_point', label: 'Primary Pain Point You Solve', type: 'textarea', placeholder: 'The specific problem this person faces that you solve...', required: true },
      { key: 'offer', label: 'Your Offer / CTA', type: 'text', placeholder: 'e.g. free audit, 14-day trial, 30-min call', required: true },
    ],
    buildPrompt: (i) => `You are a cold email expert. Write a 3-email cold outreach sequence.

Product: ${i.product_description}
Target role: ${i.target_role} at ${i.target_company_type}
Pain point: ${i.pain_point}
Offer/CTA: ${i.offer}

Email 1: Relevance hook + problem identification + soft CTA.
Email 2 (3 days later): Add social proof or case study angle + reiterate offer.
Email 3 (5 days later): Break-up email — last attempt, make it human.

${JSON_INSTRUCTION}
Use "email" type — 3 emails, each with subject and body. Add a "list" section with personalization tips.`,
  },
  {
    slug: 'objection-handler',
    name: 'Objection Handling Coach',
    category: 'GTM & Sales',
    categorySlug: 'gtm',
    icon: '🥊',
    description: 'Generate confident, empathetic responses to every sales objection you face.',
    estimatedTime: '~25 seconds',
    inputs: [
      { key: 'product_description', label: 'Your Product / Service', type: 'textarea', placeholder: 'What you sell and what it costs...', required: true },
      { key: 'target_customer', label: 'Target Customer', type: 'text', placeholder: 'Who you sell to', required: true },
      { key: 'common_objections', label: 'Objections You\'ve Heard (one per line)', type: 'textarea', placeholder: '"It\'s too expensive"\n"We don\'t have budget right now"\n"Let me think about it"\n...', required: true },
      { key: 'price_point', label: 'Your Price Point', type: 'text', placeholder: 'e.g. $497/month, $5,000 project fee', required: false },
    ],
    buildPrompt: (i) => `You are a sales coach who trains founders to handle objections with empathy and confidence.

Product: ${i.product_description}
Customer: ${i.target_customer}
Price: ${i.price_point || 'Not specified'}

Handle each of these objections with a proven response framework (Acknowledge → Reframe → Close):
${i.common_objections}

${JSON_INSTRUCTION}
Use "cards" — one card per objection with the full response script as the body. Add a "list" section with universal objection principles.`,
  },

  // ─── PRICING & POSITIONING ──────────────────────────────────────────────────
  {
    slug: 'pricing-strategy',
    name: 'Good–Better–Best Pricing Strategy',
    category: 'Pricing & Positioning',
    categorySlug: 'pricing',
    icon: '💰',
    description: 'Design a tiered pricing structure that increases average revenue and reduces churn.',
    estimatedTime: '~25 seconds',
    inputs: [
      { key: 'product_service', label: 'Your Product / Service', type: 'textarea', placeholder: 'Describe what you offer in detail...', required: true },
      { key: 'target_customer', label: 'Target Customer', type: 'text', placeholder: 'Who buys from you?', required: true },
      { key: 'current_price', label: 'Current Price (optional)', type: 'text', placeholder: 'e.g. $99/month, $2,000 flat fee', required: false },
      { key: 'competitors', label: 'Key Competitors & Their Pricing (optional)', type: 'textarea', placeholder: 'List competitors and their approximate pricing...', required: false },
    ],
    buildPrompt: (i) => `You are a pricing strategy expert. Design a Good–Better–Best (3-tier) pricing structure.

Product: ${i.product_service}
Customer: ${i.target_customer}
Current price: ${i.current_price || 'Not set'}
Competitors: ${i.competitors || 'Not provided'}

Create 3 tiers with: memorable tier name, price recommendation, list of 5-8 features/inclusions, who it's ideal for, and the psychological pricing rationale. Make the middle tier the anchor.

${JSON_INSTRUCTION}
Use "cards" — one card per tier with features as the body. Add a "table" section comparing tiers side by side. Add a "list" section with pricing psychology tips.`,
  },
  {
    slug: 'uvp-crafter',
    name: 'Unique Value Proposition Crafter',
    category: 'Pricing & Positioning',
    categorySlug: 'pricing',
    icon: '⚡',
    description: 'Craft 5 sharp UVP options that clearly communicate why customers should choose you.',
    estimatedTime: '~20 seconds',
    inputs: [
      { key: 'product_description', label: 'Product / Service Description', type: 'textarea', placeholder: 'What you do and for whom...', required: true },
      { key: 'target_customer', label: 'Target Customer', type: 'text', placeholder: 'Who is this for?', required: true },
      { key: 'main_benefit', label: 'Primary Benefit / Outcome', type: 'textarea', placeholder: 'The #1 result customers get from using your product...', required: true },
      { key: 'key_differentiator', label: 'Key Differentiator vs Competitors', type: 'textarea', placeholder: 'What makes you different or better than alternatives?', required: true },
    ],
    buildPrompt: (i) => `You are a positioning expert and copywriter. Craft 5 distinct Unique Value Proposition options.

Product: ${i.product_description}
Customer: ${i.target_customer}
Main benefit: ${i.main_benefit}
Differentiator: ${i.key_differentiator}

For each UVP: write the statement (max 15 words), explain the angle/approach used, and rate its strength for different channels (website hero, pitch, ads).

${JSON_INSTRUCTION}
Use "cards" — one card per UVP option. Add a "list" section with guidance on how to test and choose the best one.`,
  },

  // ─── CONTENT & SEO ──────────────────────────────────────────────────────────
  {
    slug: 'service-page-copy',
    name: 'High-Converting Service Page Copy',
    category: 'Content & SEO',
    categorySlug: 'content',
    icon: '🖊️',
    description: 'Generate full website service page copy — hero, benefits, social proof, and CTA sections.',
    estimatedTime: '~40 seconds',
    inputs: [
      { key: 'product_service', label: 'Product / Service Name & Description', type: 'textarea', placeholder: 'Describe your offering in detail...', required: true },
      { key: 'target_audience', label: 'Target Audience', type: 'text', placeholder: 'Who is visiting this page?', required: true },
      { key: 'key_benefits', label: 'Key Benefits (one per line)', type: 'textarea', placeholder: 'Save 10 hours per week\nReduce customer churn by 30%\n...', required: true },
      { key: 'social_proof', label: 'Social Proof / Testimonials (optional)', type: 'textarea', placeholder: 'Paste any testimonials, stats, or notable clients...', required: false },
      { key: 'cta_goal', label: 'Desired Conversion Action', type: 'text', placeholder: 'e.g. book a demo, start free trial, get a quote', required: true },
    ],
    buildPrompt: (i) => `You are an Ogilvy-level copywriter. Write full website service page copy.

Product: ${i.product_service}
Audience: ${i.target_audience}
Benefits: ${i.key_benefits}
Social proof: ${i.social_proof || 'Not provided'}
Goal: ${i.cta_goal}

Write all sections: Hero (headline + subheadline), Problem statement, Solution overview, Benefits (3-5 with descriptions), How it works (3 steps), Social proof section, FAQ (3 questions), and CTA section.

${JSON_INSTRUCTION}
Use "cards" — one card per page section. Add a "list" section with copy improvement suggestions.`,
  },
  {
    slug: 'social-hook-generator',
    name: 'Social Media Hook Generator',
    category: 'Content & SEO',
    categorySlug: 'content',
    icon: '🪝',
    description: 'Generate 10 high-performing opening hooks for social media posts that stop the scroll.',
    estimatedTime: '~20 seconds',
    inputs: [
      { key: 'topic', label: 'Post Topic', type: 'text', placeholder: 'What is this post about?', required: true },
      { key: 'target_audience', label: 'Target Audience', type: 'text', placeholder: 'Who should stop scrolling for this?', required: true },
      { key: 'platform', label: 'Platform', type: 'select', placeholder: 'Select platform', required: true, options: ['LinkedIn', 'Twitter/X', 'Instagram', 'TikTok', 'Threads'] },
      { key: 'content_goal', label: 'Content Goal', type: 'select', placeholder: 'Select goal', required: true, options: ['Drive traffic', 'Build awareness', 'Generate leads', 'Educate', 'Build community'] },
    ],
    buildPrompt: (i) => `You are a viral content strategist. Generate 10 high-performing social media hooks for ${i.platform}.

Topic: ${i.topic}
Audience: ${i.target_audience}
Goal: ${i.content_goal}

Use diverse hook formulas: curiosity gaps, bold contrarian takes, listicles, personal story openers, statistics, direct questions, and confession-style hooks. Each hook should make the reader want to read more.

${JSON_INSTRUCTION}
Use "list" for the 10 hooks. Add "cards" showing the formula used for each category. Add a "text" section with best practices for ${i.platform}.`,
  },
  {
    slug: 'seo-blog-topics',
    name: 'SEO Pain–Pillar Blog Strategy',
    category: 'Content & SEO',
    categorySlug: 'content',
    icon: '📝',
    description: 'Build a pain-based pillar + cluster content strategy that drives compounding organic traffic.',
    estimatedTime: '~35 seconds',
    inputs: [
      { key: 'business_description', label: 'Business Description', type: 'textarea', placeholder: 'What you do and what value you provide...', required: true },
      { key: 'target_audience', label: 'Target Audience', type: 'text', placeholder: 'Who you\'re trying to attract with content', required: true },
      { key: 'main_keywords', label: 'Main Keywords / Topics', type: 'text', placeholder: 'e.g. project management, remote team tools, SaaS onboarding', required: true },
      { key: 'competitor_sites', label: 'Competitor Sites (optional)', type: 'text', placeholder: 'e.g. competitor1.com, competitor2.com', required: false },
    ],
    buildPrompt: (i) => `You are an SEO content strategist. Build a pain-based pillar and cluster content plan.

Business: ${i.business_description}
Audience: ${i.target_audience}
Keywords: ${i.main_keywords}
Competitors: ${i.competitor_sites || 'Not provided'}

Create: 3 pillar topics (high-level, broad intent) and 5 cluster articles per pillar (specific pain-based long-tail queries). For each, provide: title, target keyword, search intent, and content angle.

${JSON_INSTRUCTION}
Use "cards" — one card per pillar with cluster articles as the body. Add a "table" section with a publishing calendar recommendation. Add a "list" of quick-win content opportunities.`,
  },
  {
    slug: 'seo-affiliate-review',
    name: 'SEO Affiliate Review Outline',
    category: 'Content & SEO',
    categorySlug: 'content',
    icon: '⭐',
    description: 'Generate a detailed, conversion-optimised affiliate review article outline.',
    estimatedTime: '~25 seconds',
    inputs: [
      { key: 'product_to_review', label: 'Product to Review', type: 'text', placeholder: 'Product name and category', required: true },
      { key: 'target_audience', label: 'Target Reader', type: 'text', placeholder: 'Who is searching for this review?', required: true },
      { key: 'key_features', label: 'Key Features / Pros / Cons', type: 'textarea', placeholder: 'List the main features, advantages, and any drawbacks...', required: true },
      { key: 'target_keyword', label: 'Target SEO Keyword', type: 'text', placeholder: 'e.g. "best CRM for small business"', required: true },
    ],
    buildPrompt: (i) => `You are an SEO content expert. Create a comprehensive affiliate review outline optimised for: "${i.target_keyword}"

Product: ${i.product_to_review}
Reader: ${i.target_audience}
Features/Pros/Cons: ${i.key_features}

Create a full H2/H3 outline with: intro hook, who it's for, key features breakdown, pros/cons section, pricing section, comparison vs alternatives, verdict, and FAQ. Include word count targets and conversion placement tips.

${JSON_INSTRUCTION}
Use "cards" — one card per major section with sub-sections in the body. Add a "list" for on-page SEO checklist. Add "table" for a quick pros/cons comparison.`,
  },

  // ─── METRICS & FINANCE ──────────────────────────────────────────────────────
  {
    slug: 'financial-runway',
    name: 'Financial Runway & Burn Calculator',
    category: 'Metrics & Finance',
    categorySlug: 'metrics',
    icon: '📉',
    description: 'Calculate your runway, burn rate, and model different growth and expense scenarios.',
    estimatedTime: '~20 seconds',
    inputs: [
      { key: 'monthly_revenue', label: 'Monthly Revenue ($)', type: 'number', placeholder: '0', required: true },
      { key: 'monthly_expenses', label: 'Total Monthly Expenses ($)', type: 'number', placeholder: '10000', required: true },
      { key: 'cash_in_bank', label: 'Cash in Bank ($)', type: 'number', placeholder: '250000', required: true },
      { key: 'expected_growth_rate', label: 'Expected Monthly Revenue Growth (%)', type: 'number', placeholder: '10', required: false },
      { key: 'upcoming_expenses', label: 'Upcoming One-Time Expenses (optional)', type: 'textarea', placeholder: 'e.g. $20k new hire onboarding, $5k conference...', required: false },
    ],
    buildPrompt: (i) => `You are a startup CFO. Analyse this startup's financial situation and model runway scenarios.

Monthly revenue: $${i.monthly_revenue}
Monthly expenses: $${i.monthly_expenses}
Cash in bank: $${i.cash_in_bank}
Expected monthly revenue growth: ${i.expected_growth_rate || 0}%
Upcoming expenses: ${i.upcoming_expenses || 'None'}

Calculate: current burn rate, current runway (months), break-even point, and 3 scenarios (pessimistic 0% growth, realistic given input, optimistic 2x growth). For each scenario calculate month-by-month runway.

${JSON_INSTRUCTION}
Use "table" for monthly projections (up to 18 months), "cards" for scenario summaries, and "list" for cash conservation recommendations.`,
  },
  {
    slug: 'competitive-audit',
    name: 'Competitive Blue Ocean Audit',
    category: 'Metrics & Finance',
    categorySlug: 'metrics',
    icon: '🌊',
    description: 'Map your competitive landscape and identify blue ocean opportunities your competitors miss.',
    estimatedTime: '~35 seconds',
    inputs: [
      { key: 'your_product', label: 'Your Product / Service', type: 'textarea', placeholder: 'Describe your offering in detail...', required: true },
      { key: 'competitors', label: 'Competitors (one per line)', type: 'textarea', placeholder: 'Competitor A\nCompetitor B\nCompetitor C\n...', required: true },
      { key: 'target_market', label: 'Target Market', type: 'text', placeholder: 'Your target customer segment', required: true },
      { key: 'your_differentiators', label: 'Your Current Differentiators', type: 'textarea', placeholder: 'What makes you different today?', required: true },
    ],
    buildPrompt: (i) => `You are a competitive strategy consultant. Conduct a Blue Ocean competitive audit.

My product: ${i.your_product}
Competitors: ${i.competitors}
Market: ${i.target_market}
My differentiators: ${i.your_differentiators}

Analyse: key competitive factors, where competitors are similar (red ocean), underserved segments, factors to eliminate/reduce/raise/create (ERRC grid), and blue ocean positioning opportunities.

${JSON_INSTRUCTION}
Use "table" for competitive matrix, "cards" for blue ocean opportunities, "table" for ERRC grid, and "list" for strategic recommendations.`,
  },
  {
    slug: 'economic-moat',
    name: 'Economic Moat Analysis',
    category: 'Metrics & Finance',
    categorySlug: 'metrics',
    icon: '🏰',
    description: 'Assess your competitive moat across 5 dimensions and get a roadmap to strengthen it.',
    estimatedTime: '~30 seconds',
    inputs: [
      { key: 'business_description', label: 'Business Description', type: 'textarea', placeholder: 'Describe your business model, product, and market...', required: true },
      { key: 'target_market', label: 'Target Market', type: 'text', placeholder: 'Your customer segment and market size', required: true },
      { key: 'current_advantages', label: 'Current Competitive Advantages', type: 'textarea', placeholder: 'What advantages do you have today? (tech, data, brand, network, cost, etc.)', required: true },
    ],
    buildPrompt: (i) => `You are a competitive strategy expert. Analyse the economic moat for this business.

Business: ${i.business_description}
Market: ${i.target_market}
Current advantages: ${i.current_advantages}

Rate the moat across 5 dimensions (1-10 with reasoning): Network Effects, Switching Costs, Cost Advantages, Intangible Assets (brand/IP/licenses), Efficient Scale. Provide an overall moat rating and a roadmap to strengthen the weakest areas.

${JSON_INSTRUCTION}
Use "table" for moat dimension scores, "cards" for each moat dimension deep dive, and "list" for moat-building action plan.`,
  },
  {
    slug: 'second-order-consequences',
    name: 'Second-Order Consequence Analyzer',
    category: 'Metrics & Finance',
    categorySlug: 'metrics',
    icon: '♟️',
    description: 'Think beyond obvious outcomes — map first, second, and third-order effects of your decisions.',
    estimatedTime: '~30 seconds',
    inputs: [
      { key: 'decision', label: 'Decision or Action You\'re Considering', type: 'textarea', placeholder: 'e.g. Raise prices by 30%, Hire a full-time salesperson, Pivot to enterprise...', required: true },
      { key: 'context', label: 'Business Context', type: 'textarea', placeholder: 'Your current situation, stage, team size, revenue...', required: true },
      { key: 'stakeholders', label: 'Key Stakeholders Affected', type: 'text', placeholder: 'e.g. customers, team, investors, partners', required: true },
    ],
    buildPrompt: (i) => `You are a strategic advisor and systems thinker. Map all consequences of this decision.

Decision: ${i.decision}
Context: ${i.context}
Stakeholders: ${i.stakeholders}

For each stakeholder, map: 1st order effects (immediate, obvious), 2nd order effects (what happens because of the 1st order effects), 3rd order effects (longer-term ripple effects). Then provide overall risk rating and a go/no-go recommendation with conditions.

${JSON_INSTRUCTION}
Use "cards" — one card per stakeholder with the consequence chain. Add "text" for overall risk assessment and "list" for mitigation strategies.`,
  },

  // ─── OPS, LEGAL & HIRING ────────────────────────────────────────────────────
  {
    slug: 'onboarding-email-sequence',
    name: 'Frictionless Onboarding Email Sequence',
    category: 'Ops, Legal & Hiring',
    categorySlug: 'ops',
    icon: '📬',
    description: 'Write a 5-email onboarding sequence that drives activation, reduces churn, and builds loyalty.',
    estimatedTime: '~40 seconds',
    inputs: [
      { key: 'product_description', label: 'Product / Service', type: 'textarea', placeholder: 'Describe your product and main features...', required: true },
      { key: 'target_customer', label: 'Target Customer', type: 'text', placeholder: 'Who just signed up?', required: true },
      { key: 'aha_moment', label: 'The "Aha Moment" (when users realise value)', type: 'textarea', placeholder: 'The specific moment a user first gets value — e.g. "when they connect their first integration"', required: true },
      { key: 'main_features', label: 'Top 3 Features to Highlight', type: 'textarea', placeholder: 'The 3 most important features for new users to discover...', required: true },
    ],
    buildPrompt: (i) => `You are an email marketing expert specialising in SaaS onboarding.

Product: ${i.product_description}
Customer: ${i.target_customer}
Aha moment: ${i.aha_moment}
Key features: ${i.main_features}

Write a 5-email onboarding sequence: Welcome (Day 0), Quick Win (Day 1), Feature spotlight (Day 3), Social proof/case study (Day 5), Check-in/offer help (Day 7). Each email should drive toward the aha moment.

${JSON_INSTRUCTION}
Use "email" type — 5 emails with subject and body. Add a "list" of email optimisation tips (timing, subject line formula, etc.).`,
  },
  {
    slug: 'automate-busywork',
    name: 'Automate the Busywork',
    category: 'Ops, Legal & Hiring',
    categorySlug: 'ops',
    icon: '🤖',
    description: 'Identify your highest-ROI automation opportunities and the best tools to implement them.',
    estimatedTime: '~25 seconds',
    inputs: [
      { key: 'business_type', label: 'Business Type', type: 'text', placeholder: 'e.g. SaaS startup, e-commerce brand, consulting firm', required: true },
      { key: 'current_tasks', label: 'Repetitive Tasks You Currently Do (one per line)', type: 'textarea', placeholder: 'Manually sending follow-up emails\nCopy-pasting data between tools\nScheduling social media posts\n...', required: true },
      { key: 'team_size', label: 'Team Size', type: 'text', placeholder: 'e.g. solo founder, 3 people, 10-person team', required: true },
      { key: 'tools_used', label: 'Tools You Currently Use (optional)', type: 'text', placeholder: 'e.g. Notion, Slack, HubSpot, Stripe, Gmail', required: false },
    ],
    buildPrompt: (i) => `You are an operations and automation expert. Identify the best automation opportunities for this business.

Business: ${i.business_type}
Team: ${i.team_size}
Tasks: ${i.current_tasks}
Tools: ${i.tools_used || 'Not specified'}

For each task: estimate hours saved per week, recommend specific automation tool(s), describe how to implement it, rate implementation difficulty (Easy/Medium/Hard), and estimate ROI.

${JSON_INSTRUCTION}
Use "table" for automation opportunities ranked by ROI (Task | Hours Saved | Tool | Difficulty | ROI). Add "cards" for top 3 quick wins with step-by-step implementation. Add "list" for automation stack recommendations.`,
  },
  {
    slug: 'corporate-formation-checklist',
    name: 'Startup Corporate Formation Checklist',
    category: 'Ops, Legal & Hiring',
    categorySlug: 'ops',
    icon: '📋',
    description: 'Get a prioritised legal and corporate formation checklist tailored to your stage and goals.',
    estimatedTime: '~25 seconds',
    inputs: [
      { key: 'business_type', label: 'Business Type / Industry', type: 'text', placeholder: 'e.g. SaaS, marketplace, services, hardware', required: true },
      { key: 'country', label: 'Country / Region', type: 'text', placeholder: 'e.g. United States, Canada, UK, EU', required: true },
      { key: 'stage', label: 'Current Stage', type: 'select', placeholder: 'Select stage', required: true, options: ['Pre-revenue (idea stage)', 'Early revenue', 'Raising funding', 'Scaling (post Series A)'] },
      { key: 'team_size', label: 'Team Size', type: 'text', placeholder: 'e.g. solo founder, co-founders, small team', required: true },
    ],
    buildPrompt: (i) => `You are a startup lawyer advisor. Create a corporate formation and legal compliance checklist.

Business: ${i.business_type}
Location: ${i.country}
Stage: ${i.stage}
Team: ${i.team_size}

Provide a prioritised checklist covering: entity formation, founder agreements, IP assignment, employment/contractor agreements, data privacy, fundraising legal prep, and compliance requirements. Mark each item as: Must Do Now / Do Soon / Do Later.

${JSON_INSTRUCTION}
Use "cards" — one card per legal category with checklist items in the body. Add "table" with Priority | Item | Why It Matters | When to Do It. Add "list" of red flags to avoid. Note: this is general guidance, not legal advice.`,
  },
  {
    slug: 'investor-qa',
    name: 'Investor Q&A (Elephant in the Room)',
    category: 'Ops, Legal & Hiring',
    categorySlug: 'ops',
    icon: '🐘',
    description: 'Prepare confident answers to the hardest investor questions — including the ones you\'re avoiding.',
    estimatedTime: '~30 seconds',
    inputs: [
      { key: 'company_description', label: 'Company Description', type: 'textarea', placeholder: 'What your company does, market, and business model...', required: true },
      { key: 'traction', label: 'Current Traction / Metrics', type: 'text', placeholder: 'e.g. $20k MRR, 150 customers, 6 months runway', required: true },
      { key: 'challenges', label: 'Known Weaknesses or Challenges', type: 'textarea', placeholder: 'What concerns do you think investors will have? Be honest.', required: true },
      { key: 'funding_ask', label: 'Funding Ask', type: 'text', placeholder: 'e.g. $500k pre-seed, $2M seed', required: true },
    ],
    buildPrompt: (i) => `You are a pitch coach who has sat on both sides of the table. Prepare answers to tough investor questions.

Company: ${i.company_description}
Traction: ${i.traction}
Challenges/weaknesses: ${i.challenges}
Ask: ${i.funding_ask}

Generate 10 difficult investor questions (including the "elephant in the room" questions about weaknesses) and a strong, honest answer for each. Don't sugarcoat — investors respect candour.

${JSON_INSTRUCTION}
Use "cards" — one card per Q&A pair (question as title, answer as body, difficulty rating as tag). Add "list" of general investor meeting tips.`,
  },
  {
    slug: 'lead-magnet',
    name: 'Lead Magnet Brainstorm & Outline',
    category: 'Ops, Legal & Hiring',
    categorySlug: 'ops',
    icon: '🧲',
    description: 'Generate 5 lead magnet ideas with full outlines designed to convert visitors into leads.',
    estimatedTime: '~30 seconds',
    inputs: [
      { key: 'business_description', label: 'Business Description', type: 'textarea', placeholder: 'What you do, who you serve, and what you sell...', required: true },
      { key: 'target_audience', label: 'Target Audience', type: 'text', placeholder: 'Who do you want on your email list?', required: true },
      { key: 'main_pain_point', label: 'Main Pain Point You Solve', type: 'textarea', placeholder: 'The core problem your audience faces...', required: true },
      { key: 'product_service', label: 'Your Paid Offer', type: 'text', placeholder: 'What do you ultimately want leads to buy?', required: true },
    ],
    buildPrompt: (i) => `You are a lead generation and content marketing expert. Create 5 lead magnet ideas with full outlines.

Business: ${i.business_description}
Audience: ${i.target_audience}
Pain point: ${i.main_pain_point}
Paid offer: ${i.product_service}

For each lead magnet: catchy title, format (checklist/template/guide/tool/etc.), why it attracts ideal buyers, full table of contents/outline, and how it bridges to the paid offer.

${JSON_INSTRUCTION}
Use "cards" — one card per lead magnet idea with full outline in the body. Add "list" for lead magnet promotion tactics. Add "table" for quick comparison (Format | Effort | Conversion Power | Bridge to Offer).`,
  },
  {
    slug: 'key-hire-prioritization',
    name: 'Key Hire Role Prioritization',
    category: 'Ops, Legal & Hiring',
    categorySlug: 'ops',
    icon: '👥',
    description: 'Identify your most critical next hires and build a prioritised hiring roadmap.',
    estimatedTime: '~25 seconds',
    inputs: [
      { key: 'business_stage', label: 'Business Stage', type: 'select', placeholder: 'Select stage', required: true, options: ['Pre-revenue (idea stage)', 'Early revenue ($0–$1M ARR)', 'Growth ($1M–$5M ARR)', 'Scale ($5M+ ARR)'] },
      { key: 'current_team', label: 'Current Team (roles and rough responsibilities)', type: 'textarea', placeholder: 'e.g. 2 co-founders (CEO + CTO), 1 part-time designer...', required: true },
      { key: 'biggest_bottleneck', label: 'Biggest Bottleneck Right Now', type: 'textarea', placeholder: 'What is slowing you down the most? Where are you losing deals or customers?', required: true },
      { key: 'budget', label: 'Hiring Budget (optional)', type: 'text', placeholder: 'e.g. $150k/year total, $50k for first hire', required: false },
    ],
    buildPrompt: (i) => `You are a startup talent and org design advisor. Build a hiring prioritisation plan.

Stage: ${i.business_stage}
Current team: ${i.current_team}
Bottleneck: ${i.biggest_bottleneck}
Budget: ${i.budget || 'Not specified'}

Identify the top 5 roles to hire for (in priority order), explain why each is critical, what to look for, whether to hire full-time vs contractor vs fractional, estimated cost range, and what success looks like in the first 90 days.

${JSON_INSTRUCTION}
Use "cards" — one card per hire (priority rank, role, rationale, cost, hire type as tags). Add "table" for quick reference (Rank | Role | Type | Cost | Impact). Add "list" of common hiring mistakes to avoid.`,
  },
  {
    slug: 'website-conversion-audit',
    name: 'Ogilvy Website Conversion Audit',
    category: 'Ops, Legal & Hiring',
    categorySlug: 'ops',
    icon: '🔎',
    description: 'Audit your website copy and layout against Ogilvy\'s principles to maximise conversions.',
    estimatedTime: '~35 seconds',
    inputs: [
      { key: 'website_description', label: 'Describe Your Website / Landing Page', type: 'textarea', placeholder: 'Describe each section of your page: hero headline, subheadline, CTA, features, social proof, etc. Or paste the copy directly.', required: true },
      { key: 'target_visitor', label: 'Target Visitor', type: 'text', placeholder: 'Who lands on this page?', required: true },
      { key: 'conversion_goal', label: 'Conversion Goal', type: 'text', placeholder: 'e.g. book a demo, start free trial, buy product', required: true },
      { key: 'current_conversion_rate', label: 'Current Conversion Rate (optional)', type: 'text', placeholder: 'e.g. 2.3%, unknown', required: false },
    ],
    buildPrompt: (i) => `You are a conversion rate optimisation expert trained on Ogilvy's direct response principles. Audit this website.

Page description: ${i.website_description}
Target visitor: ${i.target_visitor}
Conversion goal: ${i.conversion_goal}
Current CVR: ${i.current_conversion_rate || 'Unknown'}

Audit each element: Headline clarity and hook, Subheadline support, Hero CTA, Value proposition clarity, Social proof strength, Feature vs benefit framing, Trust signals, Page flow and friction points, Mobile considerations. Give each a score (1-10) and specific rewrite suggestions.

${JSON_INSTRUCTION}
Use "cards" — one card per audit element with score as a tag and rewrite suggestion as body. Add "table" with Element | Score | Priority | Fix. Add "list" of the top 5 highest-impact changes to make first.`,
  },
]

export function getToolBySlug(slug: string): ToolConfig | undefined {
  return tools.find(t => t.slug === slug)
}

export function getToolsByCategory(categorySlug: string): ToolConfig[] {
  return tools.filter(t => t.categorySlug === categorySlug)
}
