

import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { Resend } from "resend";

import { ENV_VARS, Environment } from "../env";
import { ContactFormSchema } from "@staffli/commons/schemas/contact-form"

const app = new Hono<{ Bindings: Environment }>().post(
  "/",
  zValidator("json", ContactFormSchema),
  async (c) => {
    try {
      const env = ENV_VARS(c.env);
      const { phone, email, message } = await c.req.valid("json");
      const resend = new Resend(env.RESEND_API_KEY);

      const html = `
        <h2>Nytt meddelande från kontaktformuläret</h2>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Telefon:</strong> ${phone}</p>
        <p><strong>Meddelande:</strong></p>
        <p>${message}</p>
      `;

      const { error } = await resend.emails.send({
        from: `Staffli Web <hej@staffli.se>`,
        to: ["hej@staffli.se"],
        bcc: ["axel.norell@gmail.com", "dieu.donny.ho@gmail.com"],
        subject: "Nytt meddelande från kontaktformuläret",
        html
      });

      if (error) {
        throw new Error(`Error sending email: ${error.message}`);
      }

      return c.json({ status: "ok" }, 200);
    } catch (error) {
      return c.json(
        {
          name: error instanceof Error ? error.name : "Error",
          message: error instanceof Error ? error.message : "Failed to send message"
        },
        400
      );
    }
  }
);

export default app;