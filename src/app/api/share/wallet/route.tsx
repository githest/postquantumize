import { NextRequest, NextResponse } from "next/server";
import { walletImage } from "@/lib/share-images";
import { buildWalletCard } from "@/lib/wallet-card";

export async function GET(req: NextRequest) {
  const c = req.nextUrl.searchParams.get("c") ?? "";
  const a = req.nextUrl.searchParams.get("a") ?? "";
  const card = await buildWalletCard(c, a).catch(() => null);
  if (!card) return NextResponse.json({ error: "Invalid or unscannable address" }, { status: 400 });
  const img = walletImage(card);
  img.headers.set("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  img.headers.set("Content-Disposition", 'inline; filename="postquantumize-wallet-check.png"');
  return img;
}
