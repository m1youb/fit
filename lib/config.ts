export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getAllowedEmail() {
  return process.env.ALLOWED_EMAIL?.trim().toLowerCase() || "";
}

export function isAllowedEmail(email: string | undefined | null) {
  const allowedEmail = getAllowedEmail();
  return Boolean(allowedEmail && email?.trim().toLowerCase() === allowedEmail);
}
