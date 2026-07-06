import { Resend } from "resend";

export async function sendContactEmail(input: {
  name: string;
  email: string;
  message: string;
}) {
  const resend = new Resend(process.env.RESEND_API_KEY);

  await resend.emails.send({
    from: "adammade contact form <contact@adammade.com>",
    to: "adam@immerse.online",
    replyTo: input.email,
    subject: `New message from ${input.name}`,
    text: `${input.message}\n\nFrom: ${input.name} <${input.email}>`,
  });
}
