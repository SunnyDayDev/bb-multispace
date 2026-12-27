import { defineRpcContract } from "@get-bb/plugin-sdk";
import { z } from "zod";
import {
  PREFERENCE_KEYS,
  preferenceDefinitions,
  type PreferenceKey,
} from "./shared/preferences.js";


const preferenceKeySchema = z.enum(
  PREFERENCE_KEYS as [PreferenceKey, ...PreferenceKey[]],
);

const preferenceValuesSchema = z.object(
  Object.fromEntries(
    PREFERENCE_KEYS.map((key) => [key, preferenceDefinitions[key].schema]),
  ) as {
    [Key in PreferenceKey]: (typeof preferenceDefinitions)[Key]["schema"];
  },
);

export const threadListRpcContract = defineRpcContract({
  listPreferences: {
    input: z.null(),
    output: z.object({ preferences: preferenceValuesSchema }).strict(),
  },
  setPreference: {
    input: z
      .object({
        key: preferenceKeySchema,
        value: z.unknown(),
        origin: z.string().min(1).optional(),
      })
      .strict(),
    output: z.object({ key: preferenceKeySchema, value: z.unknown() }).strict(),
  },
  resetPreference: {
    input: z.object({ key: preferenceKeySchema }).strict(),
    output: z.object({ key: preferenceKeySchema, value: z.unknown() }).strict(),
  },
});
