import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export interface AuthenticatedRequest {
  supabase: SupabaseClient;
  user: User;
}

export async function getAuthenticatedRequest(request: Request): Promise<AuthenticatedRequest | null> {
  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!token || !url || !publishableKey) return null;

  const supabase = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return { supabase, user: data.user };
}

export function unauthorized() {
  return NextResponse.json({ error: "Требуется авторизация VYRO." }, { status: 401 });
}

export function serverNotConfigured() {
  return NextResponse.json({ error: "Сервер VYRO ещё не подключён к Supabase. Настройте переменные окружения." }, { status: 503 });
}