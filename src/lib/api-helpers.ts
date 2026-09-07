import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { auth } from "@/auth";

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export function handleZodError(error: unknown) {
  if (error instanceof ZodError) {
    return jsonError("Validation failed", 422, error.flatten());
  }
  console.error("[api-error]", error);
  return jsonError("Internal server error", 500);
}

/** Returns the signed-in user or null. */
export async function getSessionUser() {
  const session = await auth();
  return session?.user ?? null;
}

/** Only for handlers that require an authenticated user (customer or admin). */
export async function requireAuth() {
  const user = await getSessionUser();
  return user;
}

/** Only for handlers restricted to admins. Returns null when unauthorized. */
export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") return null;
  return user;
}