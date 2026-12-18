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
  knownP2PK?: boolean;           // mined straight to a public key (a fixed historical fact)
  minedAt?: number;              // unix time of the block that paid it to its public key
}

export const WHALE_GROUPS: { key: WhaleGroup; label: string }[] = [
  { key: "exchange", label: "Exchanges" },
  { key: "government", label: "Governments" },
  { key: "satoshi", label: "Satoshi era" },
  { key: "mystery", label: "Hackers and mysteries" },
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
    id: "el-salvador-old", name: "El Salvador (old reserve address)", group: "government", chain: "BTC",
    address: "32ixEdVJWo3kmvJGMTZq5jAQVZZeuwnqzo",
    blurb: "El Salvador kept its national Bitcoin reserve here, at an address President Bukele made public.",
    source: { label: "The Block", url: "https://www.theblock.co/post/368850/el-salvador-splits-bitcoin-holdings-between-14-addresses-to-enhance-security-against-quantum-threats" },
    migrated: { on: "2025-08-29", note: "El Salvador's National Bitcoin Office split the reserve across 14 fresh addresses, none holding more than 500 BTC, citing quantum computing risk.", url: "https://www.theblock.co/post/368850/el-salvador-splits-bitcoin-holdings-between-14-addresses-to-enhance-security-against-quantum-threats" },
  },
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
    address: "12cbQLTFMXRnSzktFkuoG3eHoMeFtpTu3S", knownP2PK: true, minedAt: 1231473279,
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

  {
    id: "mtgox-trustee", name: "Mt. Gox trustee cold wallet", group: "mystery", chain: "BTC",
    address: "1JbezDVd9VsK9o1Ga9UqLydeuEvhKLAPs6",
    blurb: "Where the Mt. Gox trustee gathered the exchange's remaining Bitcoin in 2024 to repay creditors.",
    source: { label: "CoinDesk", url: "https://www.coindesk.com/markets/2024/05/28/mtgox-moves-7b-bitcoin-as-part-of-repayment-plans-sparking-btc-price-plunge" },
  },
  {
    id: "ronin-hacker", name: "Ronin bridge hacker (Lazarus)", group: "mystery", chain: "ETH",
    address: "0x098B716B8Aaf21512996dC57EB0615e2383E2f96",
    blurb: "Received 173,600 ETH stolen from the Ronin bridge in 2022. On the US Treasury sanctions list as North Korea's Lazarus Group.",
    source: { label: "US Treasury OFAC", url: "https://sanctionssearch.ofac.treas.gov/Details.aspx?id=27307" },
  },
  {
    id: "bybit-hacker", name: "Bybit hacker (Lazarus)", group: "mystery", chain: "ETH",
    address: "0x51E9d833Ecae4E8D9D8Be17300AEE6D3398C135D",
    blurb: "Named by the FBI as one of the North Korean wallets behind the $1.5B Bybit theft in February 2025.",
    source: { label: "FBI IC3", url: "https://www.ic3.gov/PSA/2025/psa250226" },
  },
  {
    id: "binance-2019-hacker", name: "Binance 2019 hacker", group: "mystery", chain: "BTC",
    address: "bc1q2rdpyt8ed9pm56u9t0zjf94zrdu6gufa47pf62",
    blurb: "One of seven addresses that held the 7,000 BTC stolen from Binance in May 2019.",
    source: { label: "CryptoSlate (Coinfirm data)", url: "https://cryptoslate.com/more-than-7000-bitcoin-stolen-from-binance-moved-to-seven-btc-addresses/" },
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
    id: "tether-btc", name: "Tether Bitcoin reserve", group: "treasury", chain: "BTC",
    address: "bc1qjasf9z3h7w3jspkhtgatgpyvvzgpa2wwd2lr0eh5tx44reyn2k7sfc27a4",
    blurb: "Backs USDT. Tether's CEO Paolo Ardoino confirmed most of the company's Bitcoin sits at this address.",
    source: { label: "The Block", url: "https://www.theblock.co/post/372898/tether-8888-btc-bitcoin-reserve-wallet" },
  },
  {
    id: "beacon-deposit", name: "Ethereum staking deposit contract", group: "treasury", chain: "ETH",
    address: "0x00000000219ab540356cBB839Cbe05303d7705Fa",
    blurb: "Holds the ETH staked to secure Ethereum. The largest ETH balance of any address.",
    source: { label: "Etherscan label", url: "https://etherscan.io/address/0x00000000219ab540356cBB839Cbe05303d7705Fa" },
  },
];
