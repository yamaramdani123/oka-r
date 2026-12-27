import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validations";
import { checkRateLimit, clientKeyFromRequest } from "@/lib/rate-limit";
import { processContactMessage } from "@/services/contact";

export async function POST(request: Request) {
  try {
    const ip = clientKeyFromRequest(request);
    const limit = checkRateLimit(`contact:${ip}`, 3, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Too many messages. Please try again in ${Math.ceil(
            limit.retryAfterSeconds / 60,
          )} minute(s).`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        },
      );
    }

    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid form data",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    // Honeypot: silently accept but do not store bot submissions.
    if (parsed.data.website) {
      return NextResponse.json({ ok: true });
    }

    await processContactMessage(parsed.data);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("[api/contact]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to send your message right now.",
      },
      { status: 500 },
    );
  }
}
