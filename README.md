# Eulerity Pitch Agent

A RAG-powered consultative sales pitch agent built for Eulerity — an AI-native marketing automation platform for multi-location and franchise brands.

A salesperson enters a brand name, industry, and business goals. The agent searches the web for that brand's real past campaigns, retrieves relevant Eulerity case study data from a vector database, and generates a tailored pitch that shows exactly how Eulerity would run that campaign better — with specific tools, verified stats, and a full spoken script.

---

## What makes this different from a simple prompt

Most AI pitch tools stuff all your data into a prompt and hope for the best. This agent does three distinct things:

1. **RAG over Eulerity's corpus** — case studies and product docs are chunked, embedded, and stored in Supabase pgvector. At query time, only the most semantically relevant chunks are retrieved and passed to Claude. This keeps costs low and accuracy high.

2. **Live campaign research** — Tavily searches the web for real campaigns the target brand has run. The pitch references an actual campaign, not a hypothetical.

3. **Stat validation** — a second Claude call cross-references every cited stat against the retrieved RAG chunks. Anything that cannot be verified is flagged before it reaches the salesperson.

---

## Demo

> Input: Subway / Fast food QSR / Improve ROAS, Reduce CAC, Improve franchise consistency

> Output: References Subway's 2023 "Eat Fresh Refresh" campaign → shows how Eulerity's Cross-Learning AI Agents and Blueprint Engine would execute the same campaign across 20,000+ locations simultaneously → proof point from The Little Gym case study (5x ROI, $0.86 CPC) → full spoken script

---

## Architecture

```
User input (brand + industry + goals)
  → POST /pitch
  → Promise.all:
      A. Voyage AI embed → Supabase pgvector → top 5 chunks
      B. Tavily search → brand's past campaigns
  → claude-sonnet-4-6 → structured pitch JSON
  → Validator call → flag unverified stats
  → Frontend renders pitch with confidence indicators
```

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React + Vite + Tailwind |
| Backend | Node.js + Express |
| Vector DB | Supabase pgvector |
| Embeddings | Voyage AI (voyage-2, 1024-dim) |
| LLM | claude-sonnet-4-6 |
| Campaign research | Tavily Search API |
| Deploy | Vercel (frontend) + Railway (backend) |

---

## Getting started

### Prerequisites

- Node.js 18+
- Supabase account (free tier)
- Voyage AI API key (free tier)
- Anthropic API key
- Tavily API key (free tier, 1,000 searches/month)

### 1. Clone and install

```bash
git clone https://github.com/yourusername/eulerity-rag
cd eulerity-rag

cd backend && npm install
cd ../frontend && npm install
```

### 2. Set up Supabase

In your Supabase SQL editor, run:

```sql
create extension if not exists vector;

create table chunks (
  id bigserial primary key,
  source text,
  content text,
  embedding vector(1024)
);

create index on chunks
using ivfflat (embedding vector_cosine_ops)
with (lists = 100);

create or replace function match_chunks(
  query_embedding vector(1024),
  match_count int default 5
)
returns table (id bigint, source text, content text, similarity float)
language sql stable as $$
  select id, source, content,
    1 - (embedding <=> query_embedding) as similarity
  from chunks
  order by embedding <=> query_embedding
  limit match_count;
$$;
```

### 3. Configure environment variables

**backend/.env**
```
ANTHROPIC_API_KEY=
VOYAGE_API_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_KEY=
TAVILY_API_KEY=
APP_SECRET=
PORT=3001
```

**frontend/.env**
```
VITE_API_URL=http://localhost:3001
VITE_APP_SECRET=
```

### 4. Populate the vector database

```bash
cd backend
node embed.js
```

This chunks all files in `/data`, embeds them with Voyage AI, and uploads to Supabase. Run once. Re-run whenever you add new case studies.

### 5. Start the servers

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

---

## Corpus

The `/data` folder contains plain text files scraped from Eulerity's public case studies and product pages:

| File | Key data |
|---|---|
| `mastercard.txt` | 85% YoY activation growth, 99.56% uptime, 45+ countries |
| `ubereats.txt` | 13%+ Google CTR, 6x social reach, sub-10-min campaign launch |
| `painting_with_a_twist.txt` | 4,430 new users/month/location, 10% of e-commerce revenue |
| `little_gym.txt` | 5x ROI, 39% of all site traffic, CPC under $1 |
| `regis_cost_cutters.txt` | 23 bookings/month, $0.86 CPC, franchise model transition |
| `financial_services.txt` | 561% YoY new site visitors, 57% form submission lift |
| `eulerity_digital_advertising.txt` | AI optimization, real-time bidding, platform integrations |
| `eulerity_for_brands.txt` | Cross-learning agents, franchise activation, brand consistency |
| `eulerity_agentic_layer_2026.txt` | Paid-to-organic layer, TikTok + OpenAI integration |

---

## Guardrails

This is built for use in real sales conversations — accuracy and trust matter.

- **Stat validator** — second Claude call flags any stat not found in RAG chunks
- **Campaign confidence flags** — Tavily results tagged high/medium/low with source URLs
- **Non-dismissible disclaimer** — visible on every pitch output
- **API key auth** — shared secret on every backend route
- **No prod logging** — request bodies never persisted
- **Stateless backend** — no inputs stored
- **Rate limiting** — 10 requests/minute per IP
- **Graceful fallbacks** — every external call wrapped, system never fails silently

---

## Cost

~$0.035 per pitch (3.5 cents). Two Claude calls dominate the cost. At 50 pitches/day that is approximately $52/month.

---

## Project context

Built as a portfolio project exploring RAG architecture, agentic pipelines, and AI-native product thinking. Inspired by Eulerity's approach to franchise marketing automation.

---

## License

MIT
