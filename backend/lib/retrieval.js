import { supabase } from './supabase.js';
import { embed } from './embeddings.js';

export async function retrieveChunks(query, matchCount = 5) {
  const queryEmbedding = await embed(query);

  const { data, error } = await supabase.rpc('match_chunks', {
    query_embedding: queryEmbedding,
    match_count: matchCount,
  });

  if (error) throw new Error(`Supabase retrieval error: ${error.message}`);
  return data;
}
