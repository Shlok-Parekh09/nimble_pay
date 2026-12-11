import { AboutHero } from "@/components/modules/aboutPage/AboutHero";
import { AboutStory } from "@/components/modules/aboutPage/AboutStory";
import { AboutSecurity } from "@/components/modules/aboutPage/AboutSecurity";
import { AboutValues } from "@/components/modules/aboutPage/AboutValues";
import { AboutCTA } from "@/components/modules/aboutPage/AboutCTA";

export default function AboutPage() {
  return (
    <main className="bg-background overflow-x-hidden">
      <AboutHero />
      <AboutStory />
      <AboutSecurity />
      <AboutValues />
      <AboutCTA />
    </main>
  );
}
