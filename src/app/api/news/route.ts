import { NextResponse } from "next/server";
import { getNews } from "@/lib/news";

export const revalidate = 3600; // cache for 1 hour

export async function GET() {
  try {
    return NextResponse.json(await getNews());
  } catch {
    return NextResponse.json(
      { articles: [], updated: new Date().toISOString(), error: "Feed fetch failed" },
      { status: 500 }
    );
  }
}
