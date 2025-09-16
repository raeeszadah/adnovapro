"use client";

import React, { useCallback, useMemo, useState } from "react";
import LandingPage from "@/components/LandingPage";
import AuthenticationModal from "@/components/AuthenticationModal";
import Dashboard from "@/components/Dashboard";
import ProductDetailsForm from "@/components/ProductDetailsForm";
import VideoPreviewAndCustomization from "@/components/VideoPreviewAndCustomization";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "sonner";
import { ListVideo, Video, ArrowLeft, User } from "lucide-react";

type AppView = "landing" | "dashboard" | "details" | "preview";

type VideoItem = {
  id: string;
  title: string;
  thumbnailUrl: string;
  createdAt: string | Date;
  duration: string;
  views?: number;
  downloads?: number;
  engagement?: number;
};

export default function Page() {
  const [view, setView] = useState<AppView>("landing");
  const [authOpen, setAuthOpen] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [userName, setUserName] = useState<string>("Creator");
  const [avatarUrl] = useState<string | undefined>(undefined);
  const [videos, setVideos] = useState<VideoItem[]>(() => demoVideos());
  const [currentVideoId, setCurrentVideoId] = useState<string | null>(null);
  const [generatedVideoSrc, setGeneratedVideoSrc] = useState<string | undefined>(undefined);

  const currentVideo = useMemo(
    () => videos.find((v) => v.id === currentVideoId) || null,
    [videos, currentVideoId]
  );

  const openAuth = useCallback(() => setAuthOpen(true), []);

  const handleEmailPasswordAuth = useCallback(
    async (payload: { mode: "signIn" | "signUp"; email: string; password: string; name?: string }) => {
      await new Promise((r) => setTimeout(r, 700));
      setAuthed(true);
      setUserName(payload.name?.trim() || payload.email.split("@")[0]);
      setView("dashboard");
    },
    []
  );

  const handleGoogleAuth = useCallback(async () => {
    await new Promise((r) => setTimeout(r, 700));
    setAuthed(true);
    setUserName("Google User");
    setView("dashboard");
  }, []);

  const handleMicrosoftAuth = useCallback(async () => {
    await new Promise((r) => setTimeout(r, 700));
    setAuthed(true);
    setUserName("Microsoft User");
    setView("dashboard");
  }, []);

  const handleLogout = useCallback(async () => {
    await new Promise((r) => setTimeout(r, 300));
    setAuthed(false);
    setView("landing");
  }, []);

  const handleCreateNew = useCallback(async () => {
    setView("details");
  }, []);

  const handleViewVideo = useCallback((id: string) => {
    setCurrentVideoId(id);
    setGeneratedVideoSrc(undefined);
    setView("preview");
  }, []);

  const handleEditVideo = useCallback((id: string) => {
    setCurrentVideoId(id);
    setGeneratedVideoSrc(undefined);
    setView("preview");
  }, []);

  const handleDeleteVideo = useCallback(
    async (id: string) => {
      await new Promise((r) => setTimeout(r, 400));
      setVideos((prev) => prev.filter((v) => v.id !== id));
      if (currentVideoId === id) {
        setCurrentVideoId(null);
      }
    },
    [currentVideoId]
  );

  const handleGenerateFromDetails = useCallback(async (values: any) => {
    await new Promise((r) => setTimeout(r, 900));
    const id = cryptoId();
    const createdAt = new Date();
    const thumb =
      "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1200&auto=format&fit=crop";
    const newItem: VideoItem = {
      id,
      title: values.title || "Generated Ad",
      thumbnailUrl: thumb,
      createdAt,
      duration: "00:30",
      views: 0,
      downloads: 0,
      engagement: 42,
    };
    setVideos((prev) => [newItem, ...prev]);
    setCurrentVideoId(id);
    setGeneratedVideoSrc(undefined);
    setView("preview");
  }, []);

  const HeaderActions = () => {
    return (
      <div className="flex items-center gap-2">
        {authed ? (
          <>
            <Button
              variant={view === "dashboard" ? "default" : "secondary"}
              className={view === "dashboard" ? "" : "bg-secondary text-foreground hover:bg-secondary/80"}
              onClick={() => setView("dashboard")}
            >
              <ListVideo className="h-4 w-4 mr-2" aria-hidden="true" />
              Dashboard
            </Button>
            <Button onClick={handleCreateNew} className="gap-2">
              <Video className="h-4 w-4" aria-hidden="true" />
              New Ad
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              Sign out
            </Button>
          </>
        ) : (
          <>
            {view !== "landing" && (
              <Button variant="ghost" onClick={() => setView("landing")}>
                <ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" />
                Home
              </Button>
            )}
            <Button onClick={openAuth} className="gap-2">
              <User className="h-4 w-4" aria-hidden="true" />
              Sign in
            </Button>
          </>
        )}
      </div>
    );
  };

  return (
    <main className="min-h-dvh w-full bg-[rgb(9,12,22)] text-slate-100">
      <Toaster richColors position="top-center" />
      {/* App Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-[rgba(9,12,22,0.8)] backdrop-blur">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/20 text-primary">
              <Video className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-slate-100 font-semibold tracking-tight">AdNova AI</p>
              <p className="text-xs text-slate-400">Creative Ads, Powered by Intelligence</p>
            </div>
          </div>
          <HeaderActions />
        </div>
      </header>

      {/* Page Content */}
      <div className="container mx-auto px-4">
        {/* Landing */}
        {view === "landing" && (
          <div className="py-8 sm:py-10">
            <LandingPage
              onGetStarted={() => setAuthOpen(true)}
              className="mx-auto"
            />
          </div>
        )}

        {/* Dashboard */}
        {view === "dashboard" && authed && (
          <div className="py-6 sm:py-8">
            <Dashboard
              userName={userName}
              avatarUrl={avatarUrl}
              videos={videos}
              onCreateNew={handleCreateNew}
              onView={handleViewVideo}
              onEdit={handleEditVideo}
              onDelete={handleDeleteVideo}
              onLogout={handleLogout}
              showAnalytics
            />
          </div>
        )}

        {/* Product Details */}
        {view === "details" && authed && (
          <div className="py-6 sm:py-8 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button variant="ghost" onClick={() => setView("dashboard")} className="gap-2">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to Dashboard
                </Button>
              </div>
            </div>
            <Separator className="bg-border/60" />
            <ProductDetailsForm onGenerate={handleGenerateFromDetails} />
          </div>
        )}

        {/* Preview & Customize */}
        {view === "preview" && authed && (
          <div className="py-6 sm:py-8 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button variant="ghost" onClick={() => setView("dashboard")} className="gap-2">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to Dashboard
                </Button>
              </div>
            </div>
            <Separator className="bg-border/60" />
            <VideoPreviewAndCustomization
              initialVideoSrc={generatedVideoSrc}
              initialScript={
                currentVideo
                  ? `Introducing ${currentVideo.title}. Experience outstanding quality and performance. Elevate your brand with AdNova AI.`
                  : "Welcome to your generated video script. You can edit this text to refine narration or captions."
              }
            />
          </div>
        )}
      </div>

      {/* Authentication Modal */}
      <AuthenticationModal
        open={authOpen}
        onOpenChange={setAuthOpen}
        onEmailPasswordAuth={handleEmailPasswordAuth}
        onGoogleAuth={handleGoogleAuth}
        onMicrosoftAuth={handleMicrosoftAuth}
      />
      <div className="pb-10" />
    </main>
  );
}

function cryptoId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2);
}

function demoVideos(): VideoItem[] {
  return [
    {
      id: cryptoId(),
      title: "HyperFlex Runner Pro",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1200&auto=format&fit=crop",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      duration: "00:15",
      views: 12450,
      downloads: 320,
      engagement: 58,
    },
    {
      id: cryptoId(),
      title: "GlowSkin Serum Campaign",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1543508282-6319a3e2621f?q=80&w=1200&auto=format&fit=crop",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6),
      duration: "00:30",
      views: 8420,
      downloads: 210,
      engagement: 61,
    },
    {
      id: cryptoId(),
      title: "UrbanPack Backpack Launch",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1200&auto=format&fit=crop",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12),
      duration: "00:20",
      views: 15980,
      downloads: 410,
      engagement: 65,
    },
  ];
}