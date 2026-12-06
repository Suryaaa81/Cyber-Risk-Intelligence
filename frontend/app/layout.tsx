import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cyber Risk Intelligence | Exposure Review",
  description: "Review fictional exposure cases, inspect the risk factors, and prioritize defensive controls.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
