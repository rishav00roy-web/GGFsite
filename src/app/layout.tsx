import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MotionProvider from "@/components/MotionProvider";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ggf-rural-cinema.vercel.app"),
  title: {
    default: "GGF Media & Entertainment | Rural Cinema Network, Assam",
    template: "%s | GGF Media & Entertainment",
  },
  description:
    "GGF brings licensed films to community halls and panchayat auditoriums across Assam, run by local partners. Bringing cinema to every village.",
  openGraph: {
    title: "GGF Rural Cinema Network",
    description: "Cinema beyond cities. For every village.",
    images: ["/art/og.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>
        <script
          // Lets CSS hide reveal-on-scroll content only when JavaScript is running.
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
        <MotionProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
