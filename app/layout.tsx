import type { Metadata } from "next";
import { Jua } from "next/font/google";
import "./globals.css";
import { MCPProvider } from "@/lib/mcp/mcp-context";

const jua = Jua({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-jua",
});

export const metadata: Metadata = {
  title: "보노보노 채팅",
  description: "보노보노 테마 AI 채팅",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${jua.variable} font-sans antialiased`}
      >
        <MCPProvider>
          {children}
        </MCPProvider>
      </body>
    </html>
  );
}
