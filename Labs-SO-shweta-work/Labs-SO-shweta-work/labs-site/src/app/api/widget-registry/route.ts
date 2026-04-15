import { getWidgetRegistry } from "@/lib/widget-registry/store";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const registry = await getWidgetRegistry();
    return NextResponse.json(registry);
  } catch (error) {
    console.error("Error fetching widget registry:", error);
    return NextResponse.json({ error: "Failed to fetch widget registry" }, { status: 500 });
  }
}