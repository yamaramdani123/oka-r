import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { contactSchema } from "@/lib/validations";
import type { z } from "zod";

type ContactInput = z.infer<typeof contactSchema>;

export async function processContactMessage(input: ContactInput): Promise<void> {
  const supabase = await createClient();
  if (!supabase) {
    throw new Error("Contact form is not configured yet.");
  }

  const { error: insertError } = await supabase
    .from("contact_messages")
    .insert({
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
      status: "unread",
    });

  if (insertError) {
    throw new Error("Could not save your message. Please try again later.");
  }
}
