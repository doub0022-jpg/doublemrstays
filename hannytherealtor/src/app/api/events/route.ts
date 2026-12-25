import { NextResponse } from "next/server";
import { AdminEventProvider } from "@/lib/events/providers/admin";
import { SerpApiEventProvider } from "@/lib/events/providers/serpapi";
import type { EventQuery } from "@/lib/events/types";

export const revalidate = 21600;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query: EventQuery = {
    q: url.searchParams.get("q") || undefined,
    city: url.searchParams.get("city") || undefined,
    category: url.searchParams.get("category") || undefined,
    from: url.searchParams.get("from") || undefined,
    to: url.searchParams.get("to") || undefined,
  };

  const source = url.searchParams.get("source");
  try {
    // Admin-managed content is the default. SerpApi is opt-in and server-only.
    const provider =
      source === "serpapi"
        ? new SerpApiEventProvider()
        : new AdminEventProvider();
    const events = await provider.search(query);
    return NextResponse.json({
      events,
      source: provider.name,
      notice: "Confirm details with the organiser.",
      demo: provider.name === "admin" && events.length === 0,
    });
  } catch (error) {
    const code = error instanceof Error ? error.message : "EVENT_PROVIDER_ERROR";
    const status = code === "SERPAPI_NOT_CONFIGURED" ? 503 : 502;
    return NextResponse.json(
      { events: [], error: code, notice: "Confirm details with the organiser." },
      { status },
    );
  }
}
