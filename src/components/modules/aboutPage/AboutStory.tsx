import storyImage from "@/assets/images/story.jpg";
import { SectionHeader } from "@/components/shared/SectionHeader";


export function AboutStory() {
  return (
    <section className="py-24 bg-muted/30 overflow-hidden">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-left-12 duration-1000">
            <SectionHeader
              badge="The Genesis"
              title="Designed for Everyone,"
              titleAccent="Built for Trust"
              description="Our journey began with a simple mission — to make digital transactions easier and safer for everyone. Whether you're sending money to loved ones, depositing cash through agents, or managing large-scale transactions as an admin, our platform delivers a seamless experience tailored to your needs."
              align="left"
              className="animate-none" // Disable nested animation to use parent
            />
          </div>
          <div className="relative animate-in fade-in slide-in-from-right-12 duration-1000 delay-300">
            <div className="absolute -inset-6 bg-primary/10 rounded-4xl blur-3xl z-0" />
            <div className="relative z-10 rounded-4xl overflow-hidden border border-border/50 shadow-2xl group">
              <img
                src={storyImage}
                alt=""
                loading="lazy"
                decoding="async"
                className="block w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
