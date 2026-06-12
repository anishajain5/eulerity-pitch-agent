import { tavily } from '@tavily/core';
import 'dotenv/config';

export async function findBrandCampaigns(brand, industry) {
  const client = tavily({ apiKey: process.env.TAVILY_API_KEY });

  const result = await client.search(
    `${brand} digital marketing campaign advertising 2023 2024 2025`,
    {
      searchDepth: 'basic',
      maxResults: 5,
      includeAnswer: true,
    }
  );

  return (result.results || []).map((r) => ({
    title: r.title,
    content: r.content,
    url: r.url,
  }));
}
