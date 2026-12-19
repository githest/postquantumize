import type { Metadata } from "next";
import SiteAnalytics from "@/components/SiteAnalytics";
import QuickCheck from "@/components/QuickCheck";
import { THEME_CSS, THEME_SCRIPT } from "@/lib/theme";

export const metadata: Metadata = {
  title: "postquantumize.com | Quantum Vulnerability Checker",
  description: "Free check: is your crypto wallet quantum safe? Check 37 chains, from Bitcoin, Ethereum and Solana to XRP, Dogecoin and Cardano, for an exposed public key. No wallet connect.",
  metadataBase: new URL("https://postquantumize.com"),
  openGraph: {
    title: "postquantumize.com | Is Your Wallet Quantum Safe?",
    description: "Free check: is your crypto wallet quantum safe? Check 37 chains, from Bitcoin, Ethereum and Solana to XRP, Dogecoin and Cardano, for an exposed public key. No wallet connect.",
    siteName: "postquantumize.com",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "postquantumize.com | Is Your Wallet Quantum Safe?",
    description: "Free check: is your crypto wallet quantum safe? Check 37 chains, from Bitcoin, Ethereum and Solana to XRP, Dogecoin and Cardano, for an exposed public key. No wallet connect.",
    creator: "@postquantumize",
    site: "@postquantumize",
  },
  keywords: ["post quantum cryptography", "quantum vulnerability", "crypto wallet security", "ECDSA quantum attack", "bitcoin quantum risk", "ethereum quantum", "PQC"],
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: THEME_CSS }} />
      </head>
      <body style={{ margin: 0, padding: 0 }}>
        {children}
        <QuickCheck />
        <SiteAnalytics />
      </body>
    </html>
  );
}