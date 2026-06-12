/**
 * One-time script: chunk all .txt files in data/, embed with Voyage AI, upload to Supabase.
 * Run: npm run embed
 * Re-run whenever you add new case study files.
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { supabase } from './lib/supabase.js';
import { embedBatch } from './lib/embeddings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');

const CHUNK_TOKENS = 400;
const OVERLAP_TOKENS = 50;
// Rough chars-per-token estimate for English prose
const CHARS_PER_TOKEN = 4;
const CHUNK_SIZE = CHUNK_TOKENS * CHARS_PER_TOKEN;
const OVERLAP_SIZE = OVERLAP_TOKENS * CHARS_PER_TOKEN;

function chunkText(text) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + CHUNK_SIZE, text.length);
    chunks.push(text.slice(start, end).trim());
    if (end === text.length) break;
    start += CHUNK_SIZE - OVERLAP_SIZE;
  }
  return chunks.filter((c) => c.length > 50);
}

async function main() {
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.txt'));

  if (files.length === 0) {
    console.error('No .txt files found in data/. Add case study files first.');
    process.exit(1);
  }

  console.log(`Found ${files.length} source files. Clearing existing chunks...`);
  const { error: deleteError } = await supabase.from('chunks').delete().neq('id', 0);
  if (deleteError) {
    console.error('Failed to clear chunks table:', deleteError.message);
    process.exit(1);
  }

  for (const file of files) {
    const source = file.replace('.txt', '');
    const text = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
    const chunks = chunkText(text);

    console.log(`  ${file}: ${chunks.length} chunks`);

    // One request per call to stay within Voyage free-tier 3 RPM limit
    const BATCH = 1;
    for (let i = 0; i < chunks.length; i += BATCH) {
      const batch = chunks.slice(i, i + BATCH);
      const embeddings = await embedBatch(batch);

      const rows = batch.map((content, j) => ({
        source,
        content,
        embedding: embeddings[j],
      }));

      const { error } = await supabase.from('chunks').insert(rows);
      if (error) {
        console.error(`  Insert error for ${file} batch ${i}:`, error.message);
        process.exit(1);
      }
    }

    console.log(`  ✓ ${source} embedded and uploaded`);
  }

  console.log('\nDone. Vector DB is ready.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
