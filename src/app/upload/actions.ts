"use server";

import { chunkContent } from "@/lib/chunking";
import { PDFParse } from "pdf-parse";
import { generateEmbeddings } from "@/lib/embedding";
import { db } from "@/lib/db-config";
import { documents } from "@/lib/db-schema";

export async function processPdfFile(formData: FormData) {
  try {
    const file = formData.get("pdf") as File;
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const parser = new PDFParse({ data: buffer });
    const data = await parser.getText();

    if (!data || data.text.trim().length === 0) {
      return { success: false, error: "No text found in the PDF file." };
    }

    const chunks = await chunkContent(data.text);
    const embeddings = await generateEmbeddings(chunks);

    const records = chunks.map((chunk, index) => ({
      content: chunk,
      embedding: embeddings[index],
    }));

    await db.insert(documents).values(records);
    return {
      success: true,
      message: `Successfully processed PDF file with ${chunks.length} chunks.`,
    };
  } catch (error) {
    console.error("Error processing PDF file:", error);
    return { success: false, error: "Failed to process PDF file." };
  }
}
