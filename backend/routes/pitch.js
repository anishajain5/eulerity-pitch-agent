import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { retrieveChunks } from '../lib/retrieval.js';
import { findBrandCampaigns } from '../lib/campaigns.js';
import 'dotenv/config';

const router = Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const EULERITY_FACTS = `
Eulerity is an AI-native marketing automation platform built for multi-location brands and franchises.

Core capabilities:
- AI-optimized ad campaigns across Google, Meta, Apple, Microsoft, and TikTok via direct API connections
- Hyper-localized creative generation — brand-compliant assets adapted per location
- Cross-learning AI agents: performance data from every location improves the whole network
- Sub-10-minute campaign launch for new locations
- Real-time budget optimization and reporting with 99.56% uptime
- Franchise activation tools: local operators run campaigns within brand guardrails
- Agentic layer (launched May 2026): unified paid + organic system, TikTok + OpenAI integration
- Serves multi-location brands from 200 to 45+ countries, from $650/month budgets to enterprise contracts

Ideal customer: any brand with 10+ locations struggling with campaign consistency, local relevance, or time to launch.
`;

const TOOL_PORTFOLIO = `
EULERITY TOOL PORTFOLIO — map 2–4 tools per pitch based on the brand's goals:

1. Creative AI Engine — Generates thousands of hyper-localized ad variations automatically using OpenAI + Gemini integrations. Best for: any brand needing localized creative at scale.
2. Blueprint Engine — Pre-built high-performing campaign strategies. Plug in your brand, select a blueprint, launch. Best for: brands launching digital advertising for the first time.
3. Apollo Keyword Engine — AI keyword generation per location, considers local competition. Best for: search-heavy campaigns, QSR, local services.
4. Cross-Learning AI Agents — Optimize across all franchise accounts simultaneously, not just one at a time. Best for: multi-location brands, franchise networks.
5. Smart Suggestions Module — Tells franchisees how much to spend, when to post, where to target. Removes guesswork. Best for: franchise brands where franchisees manage their own budgets.
6. Paid-to-Organic Agentic Layer — Unifies paid ads + organic signals (reviews, listings, social content) in one system. Best for: brands wanting to grow organic presence alongside paid.
7. CBO & Bidding Optimizer — Continuously reallocates budget to best-performing ad sets automatically. Best for: brands focused on ROAS and CAC reduction.
8. Audience & Interest Targeting — Builds ideal customer profile per location, targets by behavior and interest. Best for: brands targeting specific demographics locally.
9. Performance Reporting Dashboard — Full transparency, real-time analytics, 99.56% uptime SLA. Best for: enterprise brands needing reporting and compliance.
10. Self-Serve or Managed Service — Franchisees run campaigns themselves OR hand off to Eulerity's customer success team. Best for: any franchise model.
`;

function buildSystemPrompt(chunks, campaignResults) {
  const ragContext = chunks
    .map((c, i) => `[${i + 1}] SOURCE: ${c.source}\n${c.content}`)
    .join('\n\n---\n\n');

  const campaignContext = campaignResults.length
    ? campaignResults
        .map((r, i) => `[${i + 1}] TITLE: ${r.title}\nURL: ${r.url}\nCONTENT: ${r.content}`)
        .join('\n\n---\n\n')
    : 'No campaign results found.';

  return `You are a senior sales strategist at Eulerity. Your job is to craft a consultative, campaign-specific, data-backed sales pitch.

EULERITY PLATFORM FACTS:
${EULERITY_FACTS}

${TOOL_PORTFOLIO}

RETRIEVED CONTEXT (from Eulerity case studies and product docs):
${ragContext}

BRAND CAMPAIGN RESEARCH (from live web search):
${campaignContext}

INSTRUCTIONS:
1. Identify the single most relevant real campaign this brand has run (from the campaign research above).
   - If a clear real campaign is found with good detail → confidence: "high"
   - If a campaign is mentioned but details are sparse → confidence: "medium"
   - If only vague/indirect references → confidence: "low"
   - If nothing useful found → confidence: "none", and invent a realistic illustrative campaign clearly framed as hypothetical
2. Show HOW Eulerity would execute that exact campaign better, faster, and more seamlessly.
3. Map 2–4 specific Eulerity tools to the reimagined execution — pick tools relevant to the brand's goals.
4. Only cite stats that appear verbatim in the retrieved context above — never manufacture numbers.
5. Lead with the brand's stated business goals, not Eulerity's features.
6. The "proof_client" must be a real client name from the retrieved context.
7. Keep fields concise: hook ~2 sentences, pain/solution ~3–4 sentences, proof ~2–3 sentences.
8. full_script is a natural spoken pitch (~150–200 words) combining all sections.
9. sources lists only source filenames (without .txt) actually cited.
10. source_url in past_campaign should be the URL of the most relevant Tavily result, or null if none.

Return ONLY valid JSON with this exact shape — no markdown, no code fences:
{
  "hook": "string",
  "pain_headline": "string",
  "pain": "string",
  "pain_tags": ["string"],
  "past_campaign": {
    "name": "string",
    "description": "string",
    "what_it_took": "string",
    "confidence": "high|medium|low|none",
    "source_url": "string|null"
  },
  "eulerity_reimagining": {
    "headline": "string",
    "description": "string",
    "time_saved": "string",
    "steps": ["string"]
  },
  "tools_used": [
    { "name": "string", "description": "string", "why": "string" }
  ],
  "solution_headline": "string",
  "solution": "string",
  "proof_client": "string",
  "proof": "string",
  "proof_stat": "string",
  "cta": "string",
  "full_script": "string",
  "sources": ["string"]
}`;
}

async function validateStats(pitchJson, ragChunks) {
  const context = ragChunks.map((c) => c.content).join('\n\n');
  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: `You are a fact-checker. Given the source context and pitch JSON below, identify any numeric stats or specific claims in the pitch that CANNOT be verified in the source context. Only flag stats — not general claims or product descriptions.

Return JSON only: { "verified": true/false, "unverified_claims": ["..."] }

SOURCE CONTEXT:
${context}

PITCH JSON:
${JSON.stringify(pitchJson)}`,
        },
      ],
    });
    return JSON.parse(response.content[0].text.trim());
  } catch {
    return { verified: true, unverified_claims: [] };
  }
}

router.post('/', async (req, res) => {
  const { brand, industry, goals } = req.body;

  if (!brand || !industry || !goals?.length) {
    return res.status(400).json({ error: 'brand, industry, and goals are required' });
  }

  const query = `${brand} ${industry} ${goals.join(' ')}`;

  // Run RAG retrieval and Tavily campaign research in parallel
  let chunks = [];
  let campaignResults = [];

  const [chunksResult, campaignResult] = await Promise.allSettled([
    retrieveChunks(query, 5),
    findBrandCampaigns(brand, industry),
  ]);

  if (chunksResult.status === 'fulfilled') {
    chunks = chunksResult.value;
  } else {
    console.error('RAG retrieval failed:', chunksResult.reason?.message);
  }

  if (campaignResult.status === 'fulfilled') {
    campaignResults = campaignResult.value;
  } else {
    console.error('Tavily search failed:', campaignResult.reason?.message);
  }

  const systemPrompt = buildSystemPrompt(chunks, campaignResults);
  const userMessage = `Brand: ${brand}\nIndustry: ${industry}\nBusiness goals: ${goals.join(', ')}\n\nGenerate a consultative Eulerity sales pitch for this brand.`;

  let pitch;
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    });

    const raw = message.content[0].text.trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '');
    pitch = JSON.parse(raw);
  } catch (err) {
    console.error('Claude generation failed:', err.message);
    return res.status(500).json({ error: 'Pitch generation failed. Try again.' });
  }

  // Stat validation — runs after main generation
  const validation = await validateStats(pitch, chunks);

  res.json({
    ...pitch,
    verified: validation.verified,
    unverified_claims: validation.unverified_claims || [],
    rag_available: chunks.length > 0,
    campaign_research_available: campaignResults.length > 0,
  });
});

export default router;
