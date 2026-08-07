import type { Metadata } from "next";
import "./globals.css";
import { SimulationProvider } from "../context/SimulationContext";
import ParticleField from "../components/ParticleField";
import FloatingNav from "../components/FloatingNav";

export const metadata: Metadata = {
  title: "InfernoServe AI — Phonk-Themed Asynchronous Inference Engine",
  description: "Redis-powered asynchronous model serving infrastructure for DistilBERT, capable of sub-300ms median latency under heavy loads.",
  keywords: ["AI Infrastructure", "FastAPI", "Redis Queue", "MLOps", "Model Serving", "DistilBERT", "Asynchronous Inference"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="bg-background text-white font-sans selection:bg-phonk-purple/40 selection:text-white min-h-screen relative flex flex-col antialiased">
        <SimulationProvider>
          {/* Background Matrix/Particle field */}
          <ParticleField />
          
          {/* Main Floating Glass Header */}
          <FloatingNav />
          
          {/* Page content with spacing for floating navbar */}
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-16 relative z-10 flex flex-col">
            {children}
          </main>
        </SimulationProvider>
      </body>
    </html>
  );
}
