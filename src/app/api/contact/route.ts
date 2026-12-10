import { Resend } from "resend";
import { z } from "zod";

/**
 * POST /api/contact sends an enquiry to Reyan via Resend.
 *
 * Environment (set in .env.local, never committed):
 *   RESEND_API_KEY      Resend API key
 *   CONTACT_TO_EMAIL    inbox that receives enquiries
 *   CONTACT_FROM_EMAIL  verified Resend sender, e.g. "Portfolio <hello@yourdomain.com>"
 */

const ContactSchema = z.object({
  name: z.string().trim().min(1, "Please tell me your name.").max(100),
  email: z.email("Please enter a valid email address."),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least a sentence about your project.")
    .max(5000, "Please keep the message under 5,000 characters."),
  /** Honeypot: hidden from people, so only bots fill it in. */
  company: z.string().optional(),
});

export type ContactInput = z.infer<typeof ContactSchema>;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Send the form as JSON." }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, errors: z.flattenError(parsed.error).fieldErrors },
      { status: 422 },
    );
  }

  // A bot filled the honeypot: report success, send nothing.
  if (parsed.data.company) return Response.json({ ok: true });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    return Response.json(
      { ok: false, error: "The contact form isn't set up yet. Please use the social links." },
      { status: 503 },
    );
  }

  const { name, email, message } = parsed.data;
  const { error } = await new Resend(apiKey).emails.send({
    from,
    to,
    replyTo: email,
    subject: `New enquiry from ${name}`,
    text: `${message}\n\n${name} <${email}>`,
  });

  if (error) {
    console.error("[api/contact] Resend error:", error);
    return Response.json(
      { ok: false, error: "Your message couldn't be sent. Please try again in a moment." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
