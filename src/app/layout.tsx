
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AppShell } from '@/components/app-shell';


export const metadata: Metadata = {
  title: 'GrahakkCRM',
  description: 'A dashboard for sales tracking and intelligent task automation.',
  icons: {
    icon: '/icons/favicon.png',
    shortcut: '/icons/favicon.ico',
    apple: '/icons/apple-touch-icon.png',
  },
};

// To use a custom favicon, put files in `public/icons/` and Next will serve them.
// Example commands to create a multi-size .ico (if you have ImageMagick):
// magick convert your-image.png -define icon:auto-resize=64,48,32,16 public/icons/favicon.ico
// Or simply place a PNG at `public/icons/favicon.png` and the metadata above will use it.

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
          <AppShell>
            {children}
          </AppShell>
          <Toaster />
      </body>
    </html>
  );
}
