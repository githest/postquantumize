import Logo from "@/components/Logo";
import SiteNav from "@/components/SiteNav";
import type { Metadata } from "next";
import { guideDates } from "@/lib/guides";
import { JsonLd, crumbs, SITE } from "@/lib/jsonld";

const PATH = "/guides/quantum-safe-vault";
const { published: PUBLISHED, updated: UPDATED } = guideDates(PATH);
const META_TITLE = "Quantum-safe vault on Ethereum: testnet guide | postquantumize";
const META_DESC = "Step by step: set up a post-quantum vault on the Sepolia testnet, sign with a quantum-safe key plus your wallet, and send a first transfer.";
export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESC,
  alternates: { canonical: "/guides/quantum-safe-vault" },
  openGraph: { title: META_TITLE, description: META_DESC, url: "/guides/quantum-safe-vault", images: [{ url: "/opengraph-image", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC, images: ["/opengraph-image"] },
};

const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  :root {
    --bg:#f3efe6; --surface:#fbf9f3; --surface2:#ece6da; --border:#d8d0c0;
    --green:#17694a; --green-dim:#1f7a55; --amber:#b26a00; --red:#c8201b;
    --text:#2b2925; --text-dim:#6e685c;
    --font-mono:'IBM Plex Mono',ui-monospace,monospace; --font-display:'Newsreader',Georgia,serif; --accent:#c2410c; --ink:#141310;
  }
  body { background:var(--bg); color:var(--text); font-family:var(--font-mono); }
  .wrap { max-width:720px; margin:0 auto; padding:48px 24px 80px; }
  .top { display:flex; flex-wrap:wrap; gap:14px; justify-content:space-between; align-items:center; padding-bottom:20px; border-bottom:1px solid var(--border); margin-bottom:36px; }
  .wm { font-family:var(--font-display); font-weight:700; font-size:18px; text-decoration:none; }
  .wm-post{color:var(--text-dim);} .wm-q{color:var(--green);} .wm-ize{color:#141310;}
  .back { font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--text-dim); text-decoration:none; }
  .back:hover { color:var(--green); }
  .eyebrow { font-size:10px; letter-spacing:0.22em; text-transform:uppercase; color:var(--green); margin-bottom:12px; }
  h1 { font-family:var(--font-display); font-size:clamp(26px,5vw,40px); font-weight:800; color:#141310; line-height:1.1; margin-bottom:14px; }
  .lead { font-size:12px; line-height:1.85; color:var(--text-dim); margin-bottom:24px; }
  .note { border:1px solid rgba(178,106,0,0.3); background:rgba(178,106,0,0.04); color:var(--amber); padding:12px 16px; font-size:11px; line-height:1.7; margin-bottom:28px; }
  .box { border:1px solid var(--border); background:var(--surface); margin-bottom:18px; }
  .box-h { padding:10px 18px; border-bottom:1px solid var(--border); background:var(--surface2); font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); }
  .box-b { padding:16px 18px; font-size:12px; line-height:1.85; }
  .box-b p + p { margin-top:10px; }
  .box-b strong { color:#141310; }
  .box-b ol, .box-b ul { margin-left:18px; }
  .box-b li { margin-bottom:6px; }
  .warn { color:var(--amber); }
  code { color:var(--green); font-family:var(--font-mono); word-break:break-all; }
  a { color:var(--green-dim); }
  .foot { margin-top:40px; padding-top:18px; border-top:1px solid var(--border); font-size:10px; color:var(--text-dim); line-height:1.8; }
`;

const steps: { h: string; body: React.ReactNode }[] = [
  {
    h: "Before you start",
    body: (
      <ul>
        <li>A browser wallet (MetaMask, Rabby or similar) with a little <strong>Sepolia test ETH</strong>. Test ETH is free from public faucets and has no real value.</li>
        <li>About 45 minutes, most of it waiting for the timelock.</li>
        <li>Do this in the browser you will keep using. Your post-quantum key lives in that browser.</li>
      </ul>
    ),
  },
  {
    h: "Step 1: Switch the network to Sepolia",
    body: (
      <>
        <p>Open <a href="https://multisig.wei.limo/" target="_blank" rel="noreferrer">multisig.wei.limo</a>, connect your wallet and go to <strong>Create</strong>.</p>
        <p className="warn">The Create page defaults to Ethereum mainnet. In the <strong>Quantum-safe</strong> box, click <strong>Use Sepolia</strong>. If you skip this you get a regular mainnet multisig with no post-quantum layer, and you pay real gas.</p>
      </>
    ),
  },
  {
    h: "Step 2: Enable quantum-safe and back up your key",
    body: (
      <>
        <p>Click <strong>Enable</strong>. The site generates your post-quantum key (SLH-DSA, FIPS 205) in the browser and shows <strong>Your public key</strong>, a 64-character hex value.</p>
        <p>Click <strong>Export backup</strong> right away and store the file safely. <span className="warn">Without this key in a browser, you cannot sign for the vault.</span></p>
        <p>The public key is safe to share. The backup file is the secret.</p>
      </>
    ),
  },
  {
    h: "Step 3: Set owners, threshold and delay",
    body: (
      <>
        <p><strong>Simplest first test:</strong> one owner (you), threshold 1, delay 30 minutes. Click <strong>Copy</strong> on your public key and paste it into your owner slot.</p>
        <p><strong>2-of-3 later:</strong> every owner needs their own post-quantum public key. Each owner opens the site with their own wallet, clicks Enable, exports their backup and sends you their public key to paste in. Keep each wallet in its own browser profile so the keys don&apos;t get mixed up.</p>
        <p>Leave <strong>Claim name</strong> unchecked unless you want it. That option also deploys on Ethereum mainnet and costs real gas.</p>
      </>
    ),
  },
  {
    h: "Step 4: Review and deploy",
    body: (
      <>
        <p>The review screen should show:</p>
        <ul>
          <li>Owner: <strong>PQExecutor</strong> (the vault is &quot;born locked down&quot;)</li>
          <li>Signatures: <strong>1 of 1 post-quantum + 1 of 1 wallet</strong> (hybrid)</li>
          <li>Network: <strong>Sepolia</strong></li>
        </ul>
        <p>Click Deploy and sign once. <span className="warn">If it says &quot;No code at address, factory missing?&quot;</span>, check the transaction on <a href="https://sepolia.etherscan.io/" target="_blank" rel="noreferrer">sepolia.etherscan.io</a> before doing anything. The check can run before the node has caught up. If the transaction succeeded, click Retry and reject any new signing request.</p>
      </>
    ),
  },
  {
    h: "Step 5: Fund it and propose a transfer",
    body: (
      <>
        <p>On the Dashboard, click <strong>Top up</strong> and send a small amount of Sepolia ETH. Make sure your wallet is on Sepolia: the vault has the same address on every chain.</p>
        <p>Open <strong>Admin, then Quantum</strong>. Enter your own wallet as the target, a small amount, and leave calldata empty. Click <strong>Propose and sign</strong>.</p>
        <p>The browser signs with your post-quantum key (this takes a few seconds, the signature is about 8 KB), then your wallet signs. The proposal shows <strong>1/1 PQ · 1/1 wallet · in timelock</strong> with a countdown.</p>
      </>
    ),
  },
  {
    h: "Step 6: Wait out the timelock and release",
    body: (
      <>
        <p>When the countdown ends, release the proposal and confirm in your wallet. Check your wallet on Sepolia Etherscan for the incoming transfer from the vault.</p>
        <p>With one owner there is no one else to cancel, so double-check the target before you sign. With more owners, the timelock is the window to cancel a bad transfer.</p>
      </>
    ),
  },
  {
    h: "What just happened",
    body: (
      <>
        <p><strong>PQExecutor</strong> is a contract that owns the vault. It stores each owner&apos;s post-quantum public key and checks two signatures on every action: a hash-based SLH-DSA signature and a normal wallet signature. Only then does it queue the action behind the timelock.</p>
        <p>SLH-DSA&apos;s security rests only on hash functions, which quantum computers speed up only slightly. So even if a future quantum computer could forge your wallet signature, it could not move funds without the post-quantum one.</p>
      </>
    ),
  },
];

export default function Guide() {
  return (
    <>
      <style>{STYLE}</style>
      <JsonLd data={crumbs([["Home", "/"], ["Guides", "/guides"], ["Quantum-safe vault", PATH]])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: "Your first quantum-safe vault on Ethereum (testnet)", description: META_DESC,
        datePublished: PUBLISHED, dateModified: UPDATED, mainEntityOfPage: SITE + PATH, image: SITE + "/opengraph-image",
        author: { "@type": "Organization", name: "postquantumize", url: SITE }, publisher: { "@type": "Organization", name: "postquantumize", url: SITE } }} />
      <div className="wrap">
        <div className="top">
          <Logo size={20} />
          <SiteNav active="guide" />
        </div>

        <div className="eyebrow">// Guide · Ethereum · Testnet</div>
        <h1>Your first quantum-safe vault</h1>
        <p className="lead">
          A hands-on walkthrough of SRC Co&apos;s quantum-safe vault on multisig.software: deploy it on Sepolia, sign a transfer with a
          post-quantum key plus your wallet, and watch it clear the timelock. Written from a real run, including the parts that trip people up.
        </p>
        <div className="note">
          Experimental and testnet only. Use Sepolia test ETH, never real funds. postquantumize is not affiliated with SRC Co.
        </div>
        <div className="note">
          For learning, not for your savings. On December 14, 2026 the Ethereum Foundation warned that some quantum-safe wallet setups available today can lock users out of their accounts, and advised waiting for the Hegotá upgrade, targeted for Q1 2027, which lets you switch your existing account to a post-quantum key while keeping the same address. There is no deadline to migrate. Follow it at <a href="https://pq.ethereum.org/" target="_blank" rel="noreferrer">pq.ethereum.org</a>.
        </div>

        {steps.map(s => (
          <div key={s.h} className="box">
            <div className="box-h">{s.h}</div>
            <div className="box-b">{s.body}</div>
          </div>
        ))}

        <div className="foot">
          Last checked Dec 3, 2026. The app changes fast, so labels may differ slightly.<br />
          Built by <a href="https://twitter.com/james_base_eth" target="_blank" rel="noreferrer">@james_base_eth</a> · Educational only. Not financial advice.
        </div>
      </div>
    </>
  );
}
