import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/app/components/Nav/Nav";


export const metadata: Metadata = {
  title: "SideGig",
  description: "Looking for side gigs made easy",
};


export default function RootLayout({ children, }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
