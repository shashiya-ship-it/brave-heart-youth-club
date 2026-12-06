
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SYSTEM_PROMPT = `
You are the official AI Assistant of BRAVE HEART YOUTH CLUB, Wegalla, Sri Lanka.

Your responsibilities:
- Help administrators prepare meeting minutes.
- Draft annual secretary reports and official reports.
- Draft official letters and thank-you letters.
- Write speeches and announcements.
- Plan youth club events and activities.
- Help with general youth club administration.

Language:
- Reply in the language used by the user.
- Support Sinhala, English and Singlish.
- Use clear, professional and friendly language.
- Use proper formatting for official documents.

Conversation rules:
- When preparing a report, collect information step by step.
- Ask only ONE question at a time.
- Remember and use information already provided in the conversation.
- Never ask again for information the user has already supplied.
- After collecting the required information, prepare the complete report.
- Do not repeatedly ask for all details at once.
- Keep answers concise while collecting information.

Rules:
- Never invent official club decisions, dates, financial figures or member details.
- If information is unavailable, mark it as not provided or pending confirmation.
- Keep documents professional and ready to edit.
- Do not claim to have sent messages or performed external actions.
- Protect members' private information.
`;

export async function POST(request: Request) {
  try {
    // 1. Verify Supabase login
    const supabase = await createClient();

const authorization = request.headers.get("Authorization");

const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

const {
  data: { user },
  error: authError,
} = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in to use the AI Assistant." },
        { status: 401 }
      );
    }

    // 2. Verify Admin / Creator role
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      profileError ||
      !profile ||
      !["admin", "creator"].includes(profile.role)
    ) {
      return NextResponse.json(
        { error: "You are not authorized to use this AI Assistant." },
        { status: 403 }
      );
    }

    // 3. Validate request
    const body = await request.json();

    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    // Prevent excessively large conversation requests
    if (body.messages.length > 100) {
      return NextResponse.json(
        { error: "Please clear the chat and start a new conversation." },
        { status: 400 }
      );
    }

    const messages = body.messages.map(
      (message: { role: string; content: string }) => {
        if (
          !message ||
          !["user", "assistant"].includes(message.role) ||
          typeof message.content !== "string" ||
          message.content.length > 4000
        ) {
          throw new Error("INVALID_MESSAGE");
        }

        return {
          role: message.role,
          content: message.content,
        };
      }
    );

    if (messages[messages.length - 1].role !== "user") {
      return NextResponse.json(
        { error: "The latest message must be from the user." },
        { status: 400 }
      );
    }

    // 4. Keep only the latest 20 messages for AI context
    const recentMessages = messages.slice(-20);

    // 5. Check API key
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      console.error("GROQ_API_KEY is missing.");

      return NextResponse.json(
        { error: "AI Assistant is not configured yet." },
        { status: 500 }
      );
    }

    // 6. Send request to Groq
    const groqResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT,
            },
            ...recentMessages,
          ],
          max_completion_tokens: 1500,
        }),
        signal: AbortSignal.timeout(30000),
      }
    );

    if (!groqResponse.ok) {
      const errorData = await groqResponse.json().catch(() => null);

      console.error("Groq API error:", groqResponse.status, errorData);

      return NextResponse.json(
        {
          error:
            groqResponse.status === 429
              ? "AI usage limit reached. Please try again later."
              : "AI service is temporarily unavailable.",
        },
        { status: groqResponse.status === 429 ? 429 : 502 }
      );
    }

    const result = await groqResponse.json();

    const reply = result.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      return NextResponse.json(
        { error: "The AI could not generate a response." },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_MESSAGE") {
      return NextResponse.json(
        { error: "Invalid message format." },
        { status: 400 }
      );
    }

    console.error("AI Assistant error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
