import { getLiveQTI } from "./qti-live";
import { CHAIN_STAGES } from "./stages";
import type { SiteLive } from "./share-images";

// Live numbers for the strip at the bottom of every link card.
export async function siteLive(): Promise<SiteLive> {
  const qti = await getLiveQTI().then(l => l.qti.score).catch(() => null);
  const ready = CHAIN_STAGES.filter(c => c.cells.accounts.stage === "optin" || c.cells.accounts.stage === "default").length;
  return { qti, ready, total: CHAIN_STAGES.length };
}
