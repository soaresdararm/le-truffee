import { publicCatalog } from "../../../lib/store";
export async function GET() {
  try {
    return Response.json(await publicCatalog(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "Catálogo indisponível" }, { status: 503 });
  }
}
