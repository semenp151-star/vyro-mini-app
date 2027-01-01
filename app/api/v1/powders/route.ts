import { NextResponse } from "next/server";
import { getAuthenticatedRequest, unauthorized } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await getAuthenticatedRequest(request);
  if (!auth) return unauthorized();
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  let builder = auth.supabase.from("powders").select("*").is("deleted_at", null).order("name");
  if (query) builder = builder.ilike("name", `%${query.replace(/[%_]/g, "\\$&")}%`);
  const { data, error } = await builder.limit(300);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedRequest(request);
  if (!auth) return unauthorized();
  let body: Record<string, unknown>;
  try { body = await request.json() as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Некорректный JSON." }, { status: 400 }); }
  const name = String(body.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "Название порошка обязательно." }, { status: 400 });
  const row = {
    owner_id: auth.user.id, name,
    manufacturer: String(body.manufacturer ?? ""),
    series: String(body.series ?? ""), article: String(body.article ?? ""),
    min_temp_c: body.min_temp_c ?? null, max_temp_c: body.max_temp_c ?? null,
    category: String(body.category ?? ""), description: String(body.description ?? ""),
    stock_amount: body.stock_amount ?? null, stock_unit: String(body.stock_unit ?? "г"),
    qr_code: String(body.qr_code ?? ""), is_shared: false,
  };
  const { data, error } = await auth.supabase.from("powders").insert(row).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ item: data }, { status: 201 });
}