import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Socits-website",
  description: "GUSS 2025",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-8">
                <Link href={"/"} className="text-xl font-bold text-gray-900">
                  FloorPlanner
                </Link>
                <div className="hidden md:flex space-x-6">
                  <Link href={"/"} className="text-gray-600 hover:text-gray-900">Home</Link>
                  <Link href={"/dashboard"} className="text-gray-600 hover:text-gray-900">Dashboard</Link>
                  <Link href={"/dashboard/layouts"} className="text-gray-600 hover:text-gray-900">Layouts</Link>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Link href={"/profile/login"} className="text-gray-600 hover:text-gray-900">Login</Link>
              </div>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
