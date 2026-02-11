import "./globals.css";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import { Metadata, Viewport } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://animemira.com";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0d0d0f",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Mira - Watch Anime Online Free | Stream HD Anime",
    template: "%s | Mira",
  },
  description:
    "Watch anime online for free in HD quality. Stream the latest anime episodes, popular series, and classic shows. Sub and Dub available.",
  keywords: [
    "anime",
    "watch anime",
    "anime streaming",
    "free anime",
    "anime online",
    "HD anime",
    "subbed anime",
    "dubbed anime",
    "anime episodes",
  ],
  authors: [{ name: "Mira" }],
  creator: "Mira",
  publisher: "Mira",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Mira",
    title: "Mira - Watch Anime Online Free | Stream HD Anime",
    description:
      "Watch anime online for free in HD quality. Stream the latest anime episodes, popular series, and classic shows.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mira - Watch Anime Online",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mira - Watch Anime Online Free",
    description:
      "Watch anime online for free in HD quality. Stream the latest anime episodes, popular series, and classic shows.",
    images: ["/og-image.png"],
  },
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Mira",
              url: siteUrl,
              description:
                "Watch anime online for free in HD quality. Stream the latest anime episodes, popular series, and classic shows.",
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: `${siteUrl}/search?q={search_term_string}`,
                },
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
      </head>
      <body className="bg-gray-900">
        <Header />
        <main>{children}</main>
        <Footer />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };`,
          }}
        />
        <script async src="/mt/script.js" data-endpoint="/mt" />
      </body>
    </html>
  );
}
