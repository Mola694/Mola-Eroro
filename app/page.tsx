
import { Suspense } from "react";
import { connection } from "next/server";

import Navbar from "@/components/Navbar";
import Hero from "@/components/hero";
import About from "@/components/about";
import Work from "@/components/work";
import Contact from "@/components/contact";
import Footer from "@/components/footer";
import Reveal from "@/components/reveal";

async function AboutSection() {
  await connection();

  return (
    <Reveal>
      <About />
    </Reveal>
  );
}

async function ContactSection() {
  await connection();

  return (
    <Reveal>
      <Contact />
    </Reveal>
  );
}

async function FooterSection() {
  await connection();

  return <Footer />;
}

export default function Home() {
  return (
    <main>
      <Navbar />

      <Reveal>
        <Hero />
      </Reveal>

      <Suspense fallback={<div className="min-h-[400px]" />}>
        <AboutSection />
      </Suspense>

      <Reveal>
        <Work />
      </Reveal>

      <Suspense fallback={<div className="min-h-[400px] bg-[#171717]" />}>
        <ContactSection />
      </Suspense>

      <Suspense
        fallback={<div className="min-h-[160px] bg-[#171717]" />}
      >
        <FooterSection />
      </Suspense>
    </main>
  );
}
