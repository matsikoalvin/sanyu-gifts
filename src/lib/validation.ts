import { z } from "zod";
import { isValidUgandanPhone, normalisePhone } from "@/lib/utils";

const phone = z
  .string()
  .trim()
  .refine((value) => isValidUgandanPhone(value), {
    message: "Enter a valid Ugandan phone number, e.g. 0772 123 456",
  })
  .transform((value) => normalisePhone(value));

const personName = z
  .string()
  .trim()
  .min(2, "Please enter a full name")
  .max(80, "That name is a little too long");

export const quoteRequestSchema = z.object({
  areaId: z.string().trim().min(1, "Choose a delivery area"),
  landmark: z
    .string()
    .trim()
    .min(3, "Add a landmark so the rider can find them")
    .max(160, "Keep the landmark under 160 characters"),
});

export const createOrderSchema = z
  .object({
    basket: z.object({
      baseId: z.string().trim().min(1),
      items: z
        .array(
          z.object({
            id: z.string().trim().min(1),
            qty: z.number().int().min(1).max(9),
          }),
        )
        .min(1, "Add at least one treat to your basket")
        .max(24),
      note: z.string().trim().max(280, "Keep the note under 280 characters").default(""),
      giftWrap: z.boolean().default(false),
    }),
    recipient: z.object({
      name: personName,
      phone,
      email: z.preprocess(
        (value) =>
          typeof value === "string" && value.trim() === "" ? undefined : value,
        z.string().trim().email("Enter a valid email address").max(254).optional(),
      ),
    }),
    sender: z.object({
      name: personName,
      phone,
    }),
    delivery: z.object({
      areaId: z.string().trim().min(1),
      landmark: z.string().trim().min(3).max(160),
      quoteId: z.string().trim().min(8),
      requestDeliveryCode: z.boolean().default(false),
    }),
    paymentMethod: z.enum(["demo", "cod"]),
  })
  .superRefine((value, context) => {
    const seen = new Set<string>();
    for (const item of value.basket.items) {
      if (seen.has(item.id)) {
        context.addIssue({
          code: "custom",
          path: ["basket", "items"],
          message: "Each treat should appear only once.",
        });
        return;
      }
      seen.add(item.id);
    }
  });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export function fieldErrors(
  error: z.ZodError,
): Record<string, string[]> {
  const flattened = error.flatten();
  return flattened.fieldErrors as Record<string, string[]>;
}
