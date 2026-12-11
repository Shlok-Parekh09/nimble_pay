import storyImage from "@/assets/images/story.jpg";
import { Link } from "react-router";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Button } from "@/components/ui/button";
import { Smartphone, Laptop } from "lucide-react";

export default function AppShowcase() {
  return (
    <section className="py-24 bg-muted/30 overflow-hidden">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16 items-center">
          <div className="relative min-w-0 animate-in fade-in slide-in-from-left-12 duration-1000">
            <div className="absolute -inset-10 bg-primary/20 blur-[100px] rounded-full opacity-50 animate-pulse" />
            <div className="relative z-10 rounded-[3rem] overflow-hidden border border-border shadow-[0_0_50px_rgba(0,0,0,0.2)] dark:shadow-[0_0_50px_rgba(255,255,255,0.05)]">
              <img 
                src={storyImage}
                loading="lazy"
                decoding="async" 
                alt="" 
                className="w-full h-auto object-contain"
              />
              <div className="absolute inset-0 bg-linear-to-t from-background/40 to-transparent" />
            </div>
            
          </div>

          <div className="space-y-8 animate-in fade-in slide-in-from-right-12 duration-1000 delay-300">
            <SectionHeader
              badge="Seamless Experience"
              title="One Platform for All Your"
              titleAccent="Devices"
              description="Use the same wallet in your browser on a phone, tablet, or computer."
              align="left"
              className="animate-none"
            />
            
            <div className="space-y-6">
              <div className="flex gap-4 items-start group">
                <div className="h-12 w-12 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                  <Smartphone className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-xl font-bold mb-1">Mobile browser</h4>
                  <p className="text-muted-foreground">Check your balance and make demo transfers on your phone.</p>
                </div>
              </div>
              
              <div className="flex gap-4 items-start group">
                <div className="h-12 w-12 shrink-0 rounded-2xl bg-muted flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                  <Laptop className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-xl font-bold mb-1">Web Dashboard</h4>
                  <p className="text-muted-foreground">Review transaction history and explore the Agent and Admin dashboards.</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button asChild size="lg">
                <Link to="/login">Open demo</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
