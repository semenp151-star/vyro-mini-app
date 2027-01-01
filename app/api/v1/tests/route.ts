import { NextResponse } from "next/server";
import { getAuthenticatedRequest, unauthorized } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await getAuthenticatedRequest(request);
  if (!auth) return unauthorized();
  const url = new URL(request.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit") ?? 100), 1), 500);
  const { data, error } = await auth.supabase
    .from("tests").select("*").is("deleted_at", null)
    .order("date", { ascending: false }).order("time", { ascending: false }).limit(limit);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedRequest(request);
  if (!auth) return unauthorized();
  let body: Record<string, unknown>;
  try { body = await request.json() as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Некорректный JSON." }, { status: 400 }); }

  const kind = body.kind;
  if (!["powder", "skis", "combo"].includes(String(kind))) {
    return NextResponse.json({ error: "Неизвестный тип испытания." }, { status: 400 });
  }
  if (!String(body.city ?? "").trim() || !String(body.date ?? "").trim()) {
    return NextResponse.json({ error: "Дата и город обязательны." }, { status: 400 });
  }
  if ((kind === "powder" || kind === "combo") && !String(body.powder_name_snapshot ?? "").trim() && !body.powder_id) {
    return NextResponse.json({ error: "Для этого вида испытания нужен порошок." }, { status: 400 });
  }
  if ((kind === "skis" || kind === "combo") && !String(body.ski_pair_name_snapshot ?? "").trim() && !body.ski_pair_id) {
    return NextResponse.json({ error: "Для этого вида испытания нужна пара лыж." }, { status: 400 });
  }

  const allowed = [
    "id", "kind", "date", "time", "city", "track", "track_id", "style",
    "air_temp", "snow_temp", "humidity", "snow_type", "snow_structure",
    "powder_id", "powder_name_snapshot", "ski_pair_id", "ski_pair_name_snapshot",
    "speed", "speed_unit", "glide_rating", "device_name", "device_model",
    "device_unit", "device_direction", "passes", "measurements", "notes",
    "created_by_device_id",
  ];
  const row: Record<string, unknown> = { owner_id: auth.user.id };
  for (const key of allowed) if (body[key] !== undefined) row[key] = body[key];
  const { data, error } = await auth.supabase.from("tests").insert(row).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ item: data }, { status: 201 });
}