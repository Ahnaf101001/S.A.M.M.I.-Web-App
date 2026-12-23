import { Hero } from "@/components/landing/Hero";
import { ModePreview } from "@/components/landing/ModePreview";
import { Capabilities } from "@/components/landing/Capabilities";
import { Architecture } from "@/components/landing/Architecture";
import { Requirements } from "@/components/landing/Requirements";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";

export default function HomePage() {
  return (
    <>
      <Hero />

      <section id="modes" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24" aria-labelledby="modes-title">
        <SectionHeading
          id="modes-title"
          eyebrow="Interactive preview"
          title={
            <>
              Choose where it thinks. <span className="text-gradient">You decide what it does.</span>
            </>
          }
          body="Switch between Offline, Hybrid and Online, then answer a real Tier-2 approval request — exactly how the desktop HUD asks before it touches anything."
        />
        <Reveal className="mt-12">
          <ModePreview />
        </Reveal>
      </section>

      <Capabilities />
      <Architecture />
      <Requirements />
    </>
  );
}
