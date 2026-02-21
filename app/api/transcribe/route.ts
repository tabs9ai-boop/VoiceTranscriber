import { NextResponse } from "next/server";
import OpenAI from "openai";

// 1. Initialize OpenAI SDK with Groq credentials
const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY, 
  baseURL: "https://api.groq.com/openai/v1", // Points to Groq's API instead of OpenAI's
});

export async function POST(request: Request) {
  try {
    // 2. Get the form data
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Optional: Log file details for debugging
    console.log(`Processing file: ${file.name} (${file.type})`);

    // 3. Send to Groq (using OpenAI SDK compatibility)
    // Note: 'whisper-large-v3-turbo' is Groq's optimized model
    const transcription = await openai.audio.transcriptions.create({
      file: file,
      model: "whisper-large-v3-turbo", 
      response_format: "json", // Explicitly request JSON
    });

    // 4. Return the text
    return NextResponse.json({ text: transcription.text });

  } catch (error) {
    console.error("Groq Transcription error:", error);
    return NextResponse.json(
      { error: "Error processing audio with Groq" },
      { status: 500 }
    );
  }
}