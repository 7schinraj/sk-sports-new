import "server-only";
import { z } from "zod";

// Server-only secrets. Importing this file from a Client Component fails the build.
const serverSchema = z.object({
  SUPABASE_SECRET_KEY: z
    .string()
    .min(20, "Set SUPABASE_SECRET_KEY in .env.local (Supabase → Project Settings → API Keys)."),
  IP_HASH_SALT: z.string().min(16, "Set IP_HASH_SALT in .env.local."),
});

const cloudinarySchema = z.object({
  CLOUDINARY_CLOUD_NAME: z.string().min(2, "Set CLOUDINARY_CLOUD_NAME in .env.local."),
  CLOUDINARY_API_KEY: z.string().min(6, "Set CLOUDINARY_API_KEY in .env.local."),
  CLOUDINARY_API_SECRET: z.string().min(10, "Set CLOUDINARY_API_SECRET in .env.local."),
});

let cachedCloudinary: z.infer<typeof cloudinarySchema> | undefined;

/** Cloudinary credentials (server only). The secret never leaves the server. */
export function cloudinaryEnv() {
  cachedCloudinary ??= cloudinarySchema.parse({
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  });
  return cachedCloudinary;
}

let cached: z.infer<typeof serverSchema> | undefined;

/** Read lazily so pages that don't need secrets still build without them. */
export function serverEnv() {
  cached ??= serverSchema.parse({
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
    IP_HASH_SALT: process.env.IP_HASH_SALT,
  });
  return cached;
}
