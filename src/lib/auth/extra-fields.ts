import type { BetterAuthDBOptions } from "better-auth";
import z from "zod";

import { themes } from "~/lib/theme";

export const userExtraFields = {
  cmsId: {
    type: "number",
    required: false,
  },
  institute: {
    type: "string",
    required: false,
    validator: {
      input: z.string().min(2).max(50).regex(/^\w+$/),
    },
  },
  registrationStep: {
    type: "number",
    required: false,
  },
  guidelinesAcceptedAt: {
    type: "date",
    required: false,
  },
  theme: {
    type: "string",
    required: false,
    defaultValue: "system",
    validator: {
      input: z.enum(themes).optional(),
    },
  },
} as const satisfies BetterAuthDBOptions<"user">["additionalFields"];
