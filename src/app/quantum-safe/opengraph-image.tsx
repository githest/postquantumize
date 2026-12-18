import { chainsIndexImage, SHARE_SIZE } from "@/lib/share-images";
import { siteLive } from "@/lib/share-live";
import { CHAIN_STAGES, stageOf } from "@/lib/stages";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;
export const alt = "Is your chain quantum safe? Every major chain checked, from postquantumize.com";

export default async function Image() {
  const tiles = CHAIN_STAGES.map(c => ({ name: c.name, color: stageOf(c.cells.accounts.stage).color }));
  return chainsIndexImage(tiles, await siteLive());
}
