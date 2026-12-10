import { setRequestLocale } from "next-intl/server";
import CustomCursor from "@/components/effects/CustomCursor";
import PageTransition from "@/components/effects/PageTransition";
import SmoothScroll from "@/components/effects/SmoothScroll";
import FloatingCTA from "@/components/layout/FloatingCTA";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export default async function SiteLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <CustomCursor />
      <PageTransition />

      <Navbar />
      <SmoothScroll>{children}</SmoothScroll>
      <Footer />
      <FloatingCTA />
    </>
  );
}
