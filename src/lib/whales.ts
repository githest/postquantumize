// Whale watch: well-known wallets, checked by the same scanner visitors use.
// Only addresses that are publicly labelled (block explorers, Arkham, court and news
// records) or published by their owners. Each one carries the source for its label.

export type WhaleGroup = "satoshi" | "exchange" | "government" | "mystery" | "founder" | "treasury";
export type WhaleChain = "BTC" | "ETH" | "XRP";

export interface Whale {
  id: string;
  name: string;
  group: WhaleGroup;
  chain: WhaleChain;
  address: string;
  ens?: string;
  blurb: string;                 // one line on who this is
  source: { label: string; url: string };
  migrated?: { on: string; note: string; url: string };  // moved its coins to fresh addresses
}

export const WHALE_GROUPS: { key: WhaleGroup; label: string }[] = [
  { key: "exchange", label: "Exchanges" },
  { key: "government", label: "Governments" },
  { key: "satoshi", label: "Satoshi era" },
  { key: "mystery", label: "Hacks and mysteries" },
  { key: "founder", label: "Founders and foundations" },
  { key: "treasury", label: "Treasuries and contracts" },
];

export const WHALES: Whale[] = [
  // ── Exchanges ────────────────────────────────────────────────────────────
  {
    id: "binance-cold-1", name: "Binance cold wallet", group: "exchange", chain: "BTC",
    address: "34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo",
    blurb: "Long the largest Bitcoin address on the chain. Its key was exposed by past withdrawals.",
    source: { label: "Arkham via Crypto Briefing", url: "https://cryptobriefing.com/binance-cold-wallet-largest-bitcoin-address/" },
    migrated: { on: "2026-12-06", note: "Binance moved its coins from this exposed wallet to fresh addresses whose keys have never been seen, as a precaution against future quantum computers.", url: "https://www.altcoinbuzz.io/binance-bitcoin-cold-wallet-migration" },
  },
  {
    id: "binance-cold-2", name: "Binance cold wallet 2", group: "exchange", chain: "BTC",
    address: "3M219KR5vEneNb47ewrPfWyb5jQ2DjxRP6",
    blurb: "Binance's second large Bitcoin cold wallet, opened in November 2018.",
    source: { label: "Crypto Briefing", url: "https://cryptobriefing.com/binance-cold-wallet-largest-bitcoin-address/" },
  },
  {
    id: "bitfinex-cold", name: "Bitfinex cold wallet", group: "exchange", chain: "BTC",
    address: "bc1qgdjqv0av3q56jvd82tkdjpy7gdp9ut8tlqmgrpmv24sq90ecnvqqjwvw97",
    blurb: "Bitfinex's main Bitcoin cold storage, one of the largest addresses on the chain.",
    source: { label: "Public exchange label", url: "https://www.spark.money/address/bc1qgdjqv0av3q56jvd82tkdjpy7gdp9ut8tlqmgrpmv24sq90ecnvqqjwvw97" },
  },
  {
    id: "robinhood-cold", name: "Robinhood cold storage", group: "exchange", chain: "BTC",
    address: "bc1ql49ydapnjafl5t2cp9zqpjwe6pdgmxy98859v2",
    blurb: "Holds Bitcoin for Robinhood customers. Robinhood confirmed it owns this address.",
    source: { label: "CryptoSlate", url: "https://cryptoslate.com/robinhood-has-over-3b-in-bitcoin-ranks-alongside-binance-and-bitfinexs-biggest-wallets/" },
  },
  {
    id: "binance-xrp", name: "Binance XRP account", group: "exchange", chain: "XRP",
    address: "rEb8TK3gBgk5auZkwc6sHnwrGVJH8DuaLh",
    blurb: "One of Binance's main XRP Ledger accounts.",
    source: { label: "Bithomp label", url: "https://bithomp.com/explorer/rEb8TK3gBgk5auZkwc6sHnwrGVJH8DuaLh" },
  },

  // ── Governments ──────────────────────────────────────────────────────────
  {
    id: "usg-silk-road", name: "US Government (Silk Road)", group: "government", chain: "BTC",
    address: "bc1qa5wkgaew2dkv56kfvj49j0av5nml45x9ek9hz6",
    blurb: "Bitcoin seized from the Silk Road marketplace in 2020.",
    source: { label: "Arkham", url: "https://info.arkm.com/announcements/the-us-government-is-now-an-entity-on-arkham" },
  },
  {
    id: "usg-zhong", name: "US Government (James Zhong case)", group: "government", chain: "BTC",
    address: "bc1qmxjefnuy06v345v6vhwpwt05dztztmx4g3y7wp",
    blurb: "Bitcoin surrendered in the James Zhong Silk Road case.",
    source: { label: "TokenInsight", url: "https://tokeninsight.com/en/tokenwiki/all/bitcoin-addresses-related-to-the-u.s.-government" },
  },
  {
    id: "usg-bitfinex-hack", name: "US Government (Bitfinex hack)", group: "government", chain: "BTC",
    address: "bc1qkmk4v2xn29yge68fq6zh7gvfdqrvpq3v3p3y0s",
    blurb: "Bitcoin seized from the 2016 Bitfinex hackers.",
    source: { label: "Public label", url: "https://www.spark.money/address/bc1qkmk4v2xn29yge68fq6zh7gvfdqrvpq3v3p3y0s" },
  },

  // ── Satoshi era ──────────────────────────────────────────────────────────
  {
    id: "genesis", name: "Genesis address", group: "satoshi", chain: "BTC",
    address: "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
    blurb: "Bitcoin's very first block paid 50 BTC straight to Satoshi's public key in 2009.",
    source: { label: "Block 0", url: "https://mempool.space/address/1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa" },
  },
  {
    id: "satoshi-block-9", name: "Satoshi, block 9", group: "satoshi", chain: "BTC",
    address: "12cbQLTFMXRnSzktFkuoG3eHoMeFtpTu3S",
    blurb: "Mined by Satoshi. Sent the first ever Bitcoin payment, to Hal Finney, in 2009.",
    source: { label: "mempool.space", url: "https://mempool.space/address/12cbQLTFMXRnSzktFkuoG3eHoMeFtpTu3S" },
  },

  // ── Hacks and mysteries ──────────────────────────────────────────────────
  {
    id: "1feex", name: "The 1Feex wallet (Mt. Gox theft)", group: "mystery", chain: "BTC",
    address: "1FeexV6bAHb8ybZjqQMjJrcCrHGW9sb6uF",
    blurb: "Received about 80,000 BTC stolen from Mt. Gox in 2011. Not a single coin has moved since.",
    source: { label: "Mark Karpelès via Investing.com", url: "https://www.investing.com/news/cryptocurrency-news/former-mt-gox-ceo-breaks-silence-on-1feex-address-3141337" },
  },

  // ── Founders and foundations ─────────────────────────────────────────────
  {
    id: "vitalik", name: "Vitalik Buterin", group: "founder", chain: "ETH",
    address: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", ens: "vitalik.eth",
    blurb: "Ethereum's co-founder. His public ENS name points to this address.",
    source: { label: "ENS: vitalik.eth", url: "https://etherscan.io/address/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
  },
  {
    id: "ethereum-foundation", name: "Ethereum Foundation", group: "founder", chain: "ETH",
    address: "0xde0B295669a9FD93d5F28D9Ec85E40f4cb697BAe",
    blurb: "The Ethereum Foundation's long-standing wallet.",
    source: { label: "Etherscan label", url: "https://etherscan.io/address/0xde0B295669a9FD93d5F28D9Ec85E40f4cb697BAe" },
  },
  {
    id: "justin-sun", name: "Justin Sun", group: "founder", chain: "ETH",
    address: "0x3DdfA8eC3052539b6C9549F12cEA2C295cfF5296",
    blurb: "TRON's founder. Labelled \"Justin Sun\" on Etherscan.",
    source: { label: "Protos", url: "https://protos.com/?p=68632" },
  },

  // ── Treasuries and contracts ─────────────────────────────────────────────
  {
    id: "tether-treasury", name: "Tether Treasury", group: "treasury", chain: "ETH",
    address: "0x5754284f345afc66a98fbB0a0Afe71e0F007B949",
    blurb: "Where Tether mints and holds USDT on Ethereum.",
    source: { label: "Etherscan label", url: "https://etherscan.io/address/0x5754284f345afc66a98fbB0a0Afe71e0F007B949" },
  },
  {
    id: "beacon-deposit", name: "Ethereum staking deposit contract", group: "treasury", chain: "ETH",
    address: "0x00000000219ab540356cBB839Cbe05303d7705Fa",
    blurb: "Holds the ETH staked to secure Ethereum. The largest ETH balance of any address.",
    source: { label: "Etherscan label", url: "https://etherscan.io/address/0x00000000219ab540356cBB839Cbe05303d7705Fa" },
  },
];
