"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  MonitorPlay,
  Heading,
  FileVideo2,
  LayoutTemplate,
  Captions,
  Video,
  ImagePlay,
} from "lucide-react";

export interface LandingPageProps {
  className?: string;
  style?: React.CSSProperties;
  onGetStarted?: () => void;
}

const steps = [
  {
    icon: Heading,
    title: "Describe your product",
    desc:
      "Share product details, target audience, and style. Our AI understands your brand tone.",
  },
  {
    icon: MonitorPlay,
    title: "Let AI generate a custom ad video",
    desc:
      "We create scenes, motion, captions, and pacing automatically—ready to preview.",
  },
  {
    icon: FileVideo2,
    title: "Download or share instantly",
    desc:
      "Export in popular formats or share directly to your channels in one click.",
  },
];

const features = [
  {
    icon: MonitorPlay,
    title: "Real-Time Video Generation",
    desc: "Lightning-fast renders with smart scene assembly.",
  },
  {
    icon: FileVideo2,
    title: "AI-Powered Voiceovers & scripts",
    desc: "Natural voices and on-brand copy tailored to your product.",
  },
  {
    icon: Captions,
    title: "Multi-language Support",
    desc: "Auto-translate voice and captions for global reach.",
  },
  {
    icon: LayoutTemplate,
    title: "Templates for Instagram, YouTube, TikTok",
    desc: "Optimized layouts for every platform and ratio.",
  },
];

const showcase = [
  {
    src:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1600&auto=format&fit=crop",
    alt: "Sample sneaker ad",
  },
  {
    src:
      "https://images.unsplash.com/photo-1543508282-6319a3e2621f?q=80&w=1600&auto=format&fit=crop",
    alt: "Sample lifestyle ad",
  },
  {
    src:
      "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1600&auto=format&fit=crop",
    alt: "Sample product ad",
  },
];

const testimonials = [
  {
    name: "Ava Thompson",
    role: "Ecommerce Founder",
    img:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop",
    text:
      "We launched three ads in a day and doubled CTR. The AI scripts were shockingly good.",
    rating: 5,
  },
  {
    name: "Daniel Lee",
    role: "Performance Marketer",
    img:
      "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?q=80&w=800&auto=format&fit=crop",
    text:
      "Cut our production time from weeks to minutes. Exported for TikTok and YouTube seamlessly.",
    rating: 5,
  },
  {
    name: "Maya Patel",
    role: "Creative Director",
    img:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop",
    text:
      "The voiceovers and pacing feel professional. Clients love the faster turnarounds.",
    rating: 5,
  },
];

export default function LandingPage({
  className,
  style,
  onGetStarted,
}: LandingPageProps) {
  return (
    <section
      className={["w-full max-w-full", className].filter(Boolean).join(" ")}
      style={style}
      aria-label="AdNova AI Landing"
    >
      {/* Hero */}
      <div className="relative">
        <div className="container py-16 sm:py-20 md:py-24">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className="min-w-0">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tight">
                Generate High-Converting Ad Videos in Seconds with AI
              </h1>
              <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-prose">
                AdNova AI turns your product info into polished, on-brand ad
                videos—complete with scripts, voiceovers, and captions. Create
                platform-ready content in minutes, not weeks.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  onClick={onGetStarted}
                  aria-label="Get started with AdNova AI"
                >
                  Get started
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  aria-label="See how it works"
                >
                  See how it works
                </Button>
              </div>
              <div className="mt-4 text-xs text-muted-foreground">
                No credit card required
              </div>
            </div>

            {/* Mock video preview */}
            <Card className="bg-card border-border-subtle">
              <CardContent className="p-0">
                <div className="relative w-full overflow-hidden rounded-lg">
                  <div className="aspect-video relative bg-secondary">
                    <img
                      src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1600&auto=format&fit=crop"
                      alt="Sneaker product ad visual"
                      className="absolute inset-0 h-full w-full object-cover"
                      loading="lazy"
                    />
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />
                    <div className="absolute top-3 left-3 sm:top-4 sm:left-4">
                      <span className="inline-flex items-center rounded-md bg-accent/20 text-accent px-2.5 py-1 text-xs font-medium">
                        NEW ARRIVAL
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="rounded-md bg-background/60 backdrop-blur px-3 py-2 w-fit">
                        <p className="m-0 text-foreground text-sm sm:text-base">
                          HyperFlex Runner Pro
                        </p>
                        <p className="m-0 text-xs text-muted-foreground">
                          Engineered for speed. Designed for comfort.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Play preview"
                      className="group absolute inset-0 m-auto h-14 w-14 sm:h-16 sm:w-16 grid place-items-center rounded-full bg-primary/90 text-primary-foreground shadow-lg transition-transform hover:scale-105 focus-visible:scale-105 focus:outline-none"
                    >
                      <ImagePlay
                        className="h-6 w-6 sm:h-7 sm:w-7"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="container py-14 sm:py-16">
        <h2 className="text-2xl sm:text-3xl">How It Works</h2>
        <p className="mt-2 text-muted-foreground max-w-prose">
          Three simple steps to launch your next high-performing campaign.
        </p>
        <div className="mt-8 grid gap-4 sm:gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <Card
              key={i}
              className="bg-secondary/60 border-border-subtle transition-colors"
            >
              <CardHeader className="space-y-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-accent/20 text-accent">
                  <s.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <CardTitle className="text-base sm:text-lg">{s.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="container py-14 sm:py-16">
        <h2 className="text-2xl sm:text-3xl">Powerful features</h2>
        <p className="mt-2 text-muted-foreground max-w-prose">
          Everything you need to create polished ads tailored to each platform.
        </p>
        <div className="mt-8 grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <Card
              key={i}
              className="bg-secondary/60 border-border-subtle hover:bg-secondary/80 transition-colors"
            >
              <CardHeader className="space-y-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-accent/20 text-accent">
                  <f.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <CardTitle className="text-base sm:text-lg">{f.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Video Showcase */}
      <div className="container py-14 sm:py-16">
        <h2 className="text-2xl sm:text-3xl">Video Showcase</h2>
        <p className="mt-2 text-muted-foreground max-w-prose">
          See the kind of results AdNova AI can produce for your brand.
        </p>

        <div className="mt-8 grid gap-4 sm:gap-6 md:grid-cols-3">
          {showcase.map((v, i) => (
            <div key={i} className="min-w-0">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-secondary">
                <img
                  src={v.src}
                  alt={v.alt}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/20" />
                <button
                  type="button"
                  aria-label={`Play ${v.alt}`}
                  className="group absolute inset-0 m-auto grid h-12 w-12 place-items-center rounded-full bg-primary/90 text-primary-foreground shadow transition-transform hover:scale-105 focus-visible:scale-105 focus:outline-none"
                >
                  <MonitorPlay className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-2 text-sm text-muted-foreground">Sample Video</div>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="container py-14 sm:py-16">
        <h2 className="text-2xl sm:text-3xl">What customers say</h2>
        <p className="mt-2 text-muted-foreground max-w-prose">
          Trusted by ecommerce teams, agencies, and creators.
        </p>

        <div className="mt-8 grid gap-4 sm:gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Card
              key={i}
              className="bg-card border-border-subtle transition-colors"
            >
              <CardHeader className="flex flex-row items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={t.img} alt={`${t.name} profile photo`} />
                  <AvatarFallback>{t.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <CardTitle className="text-base truncate">{t.name}</CardTitle>
                  <p className="m-0 text-xs text-muted-foreground">{t.role}</p>
                </div>
              </CardHeader>
              <CardContent>
                <div
                  className="flex items-center gap-1"
                  aria-label={`${t.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <span
                      key={idx}
                      aria-hidden="true"
                      className="text-[--color-star-fill]"
                    >
                      {idx < t.rating ? "★" : "☆"}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{t.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Ready to launch + FAQ */}
      <div className="container py-16 sm:py-20 border-t border-border-subtle">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl sm:text-3xl">Ready to launch?</h2>
            <p className="mt-2 text-muted-foreground max-w-prose">
              Start generating on-brand ad videos in minutes. Scale creative
              testing without scaling headcount.
            </p>
            <div className="mt-6">
              <Button size="lg" onClick={onGetStarted} aria-label="Create your first video">
                Create your first video
              </Button>
            </div>
          </div>

          <div className="min-w-0">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="faq-1" className="border-border-subtle">
                <AccordionTrigger className="text-left">
                  Do I need editing skills?
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">
                    No editing skills required. AdNova AI handles scriptwriting,
                    voiceovers, timing, and captions. You can tweak scenes and
                    export instantly for Instagram, YouTube, and TikTok.
                  </p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="faq-2" className="border-border-subtle">
                <AccordionTrigger className="text-left">
                  Can I customize the videos?
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">
                    Yes. Adjust brand colors, fonts, aspect ratios, and scene
                    order. Use templates or start from your brief—your call.
                  </p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="faq-3" className="border-border-subtle">
                <AccordionTrigger className="text-left">
                  What formats are supported?
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">
                    Export MP4 and WebM with optional burned-in captions and
                    platform-optimized bitrates. Square, vertical, and
                    widescreen supported.
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {/* Decorative bottom spacing for visual balance */}
      <div className="pb-8" />
    </section>
  );
}