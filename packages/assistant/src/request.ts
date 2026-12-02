// Validation of POST /api/assistant bodies. Server only (zod stays out of the browser bundle).
import { z } from "zod";
import {
  ASSISTANT_LOCALES,
  MAX_ANSWER_LENGTH,
  MAX_MESSAGES,
  MAX_QUESTION_LENGTH,
} from "./protocol";

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1),
});

export const assistantRequestSchema = z
  .object({
    locale: z.enum(ASSISTANT_LOCALES),
    messages: z.array(chatMessageSchema).min(1).max(MAX_MESSAGES),
  })
  .superRefine((body, ctx) => {
    body.messages.forEach((m, i) => {
      const expected = i % 2 === 0 ? "user" : "assistant";
      if (m.role !== expected) {
        ctx.addIssue({ code: "custom", path: ["messages", i], message: "roles must alternate" });
      }
      const max = m.role === "user" ? MAX_QUESTION_LENGTH : MAX_ANSWER_LENGTH;
      if (m.content.length > max) {
        ctx.addIssue({ code: "custom", path: ["messages", i], message: "too long" });
      }
    });
    if (body.messages.at(-1)?.role !== "user") {
      ctx.addIssue({ code: "custom", path: ["messages"], message: "last message must be user" });
    }
  });
export type AssistantRequest = z.infer<typeof assistantRequestSchema>;
