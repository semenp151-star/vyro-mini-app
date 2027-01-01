import { NextResponse } from "next/server";
import { getAuthenticatedRequest, unauthorized } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await getAuthenticatedRequest(request);
  if (!auth) return unauthorized();

  const { data: profile, error } = await auth.supabase
    .from("profiles")
    .select("id, display_name, role, created_at, updated_at")
    .eq("id", auth.user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    user: { id: auth.user.id, email: auth.user.email ?? null },
    profile: profile ?? { id: auth.user.id, display_name: "", role: "participant" },
  });
}