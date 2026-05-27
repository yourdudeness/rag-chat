import { openai } from "@ai-sdk/openai";
import { embed, embedMany } from "ai";

export async function generateEmbedding(text: string): Promise<number[]> {
  const input = text.replace(/\n/g, " ");

  const { embedding } = await embed({
    model: openai.embedding("text-embedding-3-small"),
    value: input,
  });
  return embedding;
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const input = texts.map((text) => text.replace(/\n/g, " "));

  const { embeddings } = await embedMany({
    model: openai.embedding("text-embedding-3-small"),
    values: input,
  });
  return embeddings;
}
