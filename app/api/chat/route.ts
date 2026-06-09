import { google } from '@ai-sdk/google';
import { streamText, UIMessage, convertToModelMessages } from 'ai';
import { readFileSync } from 'fs';
import { join } from 'path';

// Allow streaming responses up to 60 seconds
export const maxDuration = 60;

// Read system prompt from markdown file
const systemPrompt = readFileSync(
    join(process.cwd(), 'app/api/chat/system-prompt.md'),
    'utf-8'
);

export async function POST(req: Request) {
    const { messages }: { messages: UIMessage[] } = await req.json();

    // Keep only the last 10 messages for context (no DB needed — frontend sends full history)
    const recentMessages = messages.slice(-10);

    const result = streamText({
        model: google('gemini-2.5-flash'),
        system: systemPrompt,
        messages: await convertToModelMessages(recentMessages),
    });

    return result.toUIMessageStreamResponse();
}
