import type { Metadata } from "next";
import SiteAnalytics from "@/components/SiteAnalytics";
import QuickCheck from "@/components/QuickCheck";

export const metadata: Metadata = {
  title: "postquantumize.com | Quantum Vulnerability Checker",
  description: "Free check: is your crypto wallet quantum safe? See if your public key is exposed on Bitcoin, Solana or 26 EVM chains. No wallet connect.",
  metadataBase: new URL("https://postquantumize.com"),
  openGraph: {
    title: "postquantumize.com | Is Your Wallet Quantum Safe?",
    description: "Free check: is your crypto wallet quantum safe? See if your public key is exposed on Bitcoin, Solana or 26 EVM chains. No wallet connect.",
    siteName: "postquantumize.com",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "postquantumize.com | Is Your Wallet Quantum Safe?",
    description: "Free check: is your crypto wallet quantum safe? See if your public key is exposed on Bitcoin, Solana or 26 EVM chains. No wallet connect.",
    creator: "@postquantumize",
    site: "@postquantumize",
  },
  keywords: ["post quantum cryptography", "quantum vulnerability", "crypto wallet security", "ECDSA quantum attack", "bitcoin quantum risk", "ethereum quantum", "PQC"],
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: "#f3efe6" }}>
        {children}
        <QuickCheck />
        <SiteAnalytics />
      </body>
    </html>
  );
}