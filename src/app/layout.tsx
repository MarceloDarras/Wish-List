import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { AppChrome } from "@/components/AppChrome";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PickWish — Crea y comparte tu Wishlist",
  description:
    "Organiza tus deseos, compártelos con un enlace único y evita regalos repetidos.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('wishly_theme');
    var dark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
    var savedGlass = localStorage.getItem('wishly_glass');
    if (savedGlass !== 'false') document.documentElement.classList.add('glass');
    var savedPalette = localStorage.getItem('wishly_palette');
    var valid = ['blue', 'pink', 'violet', 'orange'];
    document.documentElement.dataset.palette = valid.indexOf(savedPalette) !== -1 ? savedPalette : 'blue';
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={plusJakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans text-ink antialiased">
        <ThemeProvider>
          <AuthProvider>
            <AppChrome>{children}</AppChrome>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
