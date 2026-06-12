import { VoyageAIClient } from 'voyageai';
import 'dotenv/config';

const client = new VoyageAIClient({ apiKey: process.env.VOYAGE_API_KEY });

async function withRetry(fn, retries = 6) {
  let delay = 21000;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      if (err?.statusCode === 429 && i < retries) {
        console.log(`  Rate limited — waiting ${delay / 1000}s...`);
        await new Promise((r) => setTimeout(r, delay));
        delay = Math.min(delay * 1.5, 120000);
      } else {
        throw err;
      }
    }
  }
}

export async function embed(text) {
  const response = await withRetry(() =>
    client.embed({ input: text, model: 'voyage-2' })
  );
  return response.data[0].embedding;
}

export async function embedBatch(texts) {
  const response = await withRetry(() =>
    client.embed({ input: texts, model: 'voyage-2' })
  );
  return response.data.map((d) => d.embedding);
}
