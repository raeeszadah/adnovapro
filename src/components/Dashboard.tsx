"use client"

import * as React from "react"
import { toast } from "sonner"
import { Video, LayoutGrid, LayoutTemplate, ListVideo } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type VideoItem = {
  id: string
  title: string
  thumbnailUrl: string
  createdAt: string | Date
  duration: string
  views?: number
  downloads?: number
  engagement?: number // percentage 0-100
}

type MetricKey = "views" | "downloads" | "engagement"

export interface DashboardProps {
  className?: string
  userName?: string
  avatarUrl?: string
  videos?: VideoItem[]
  isLoading?: boolean
  onCreateNew?: () => Promise<void> | void
  onView?: (id: string) => void
  onEdit?: (id: string) => void
  onDelete?: (id: string) => Promise<void> | void
  onLogout?: () => Promise<void> | void
  showAnalytics?: boolean
}

export default function Dashboard({
  className,
  userName = "Creator",
  avatarUrl,
  videos = [],
  isLoading = false,
  onCreateNew,
  onView,
  onEdit,
  onDelete,
  onLogout,
  showAnalytics = true,
}: DashboardProps) {
  const [deletingId, setDeletingId] = React.useState<string | null>(null)
  const [metric, setMetric] = React.useState<MetricKey>("views")
  const [busy, setBusy] = React.useState(false)

  const initials = React.useMemo(() => {
    const parts = userName.trim().split(" ").filter(Boolean)
    const first = parts[0]?.[0] ?? "A"
    const last = parts[1]?.[0] ?? ""
    return (first + last).toUpperCase()
  }, [userName])

  const hasVideos = !isLoading && videos.length > 0

  const handleCreate = async () => {
    try {
      setBusy(true)
      await onCreateNew?.()
      toast.success("Let’s make something great! Starting a new ad.")
    } catch {
      toast.error("Unable to start a new ad. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const confirmDelete = async (id: string) => {
    try {
      setDeletingId(null)
      setBusy(true)
      await onDelete?.(id)
      toast.success("Video deleted.")
    } catch {
      toast.error("Unable to delete the video. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    try {
      setBusy(true)
      await onLogout?.()
      toast.success("Logged out")
    } catch {
      toast.error("Logout failed. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const totalStats = React.useMemo(() => {
    const sum = (key: MetricKey) =>
      videos.reduce((acc, v) => acc + (v[key] ?? 0), 0)
    return {
      views: sum("views"),
      downloads: sum("downloads"),
      engagement:
        videos.length > 0
          ? Math.round(
              videos.reduce((acc, v) => acc + (v.engagement ?? 0), 0) /
                videos.length
            )
          : 0,
    }
  }, [videos])

  const chartData = React.useMemo(() => {
    // Simple, deterministic sample series based on available totals
    const length = 7
    const base = (val: number) => Math.max(1, Math.round(val / (length + 2)))
    const mkSeries = (total: number) => {
      const b = base(total)
      return Array.from({ length }, (_, i) => Math.max(1, b + i * 2))
    }
    return {
      views: mkSeries(totalStats.views || 100),
      downloads: mkSeries(totalStats.downloads || 20),
      engagement: Array.from({ length: 7 }, (_, i) =>
        Math.max(10, Math.min(100, 40 + i * 8))
      ),
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    }
  }, [totalStats])

  return (
    <section
      aria-label="AdNova AI Dashboard"
      className={cn("w-full max-w-full", className)}
    >
      {/* Header */}
      <div className="w-full bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/20 text-primary">
              <ListVideo className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-foreground font-semibold text-base sm:text-lg truncate">
                AdNova AI
              </p>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Creative Ads, Powered by Intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              type="button"
              onClick={handleCreate}
              disabled={busy}
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm gap-2"
            >
              <Video className="h-4 w-4" aria-hidden="true" />
              <span>Generate New Ad</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="inline-flex items-center gap-3 rounded-md bg-secondary/40 hover:bg-secondary px-2.5 py-1.5 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  aria-label="User menu"
                >
                  <Avatar className="h-8 w-8">
                    {avatarUrl ? (
                      <AvatarImage
                        src={avatarUrl}
                        alt={`${userName} avatar`}
                      />
                    ) : null}
                    <AvatarFallback className="bg-secondary text-foreground">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline-block text-sm font-medium">
                    {userName}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 bg-popover text-popover-foreground"
              >
                <div className="px-2 py-1.5">
                  <p className="text-xs text-muted-foreground">
                    Signed in as
                  </p>
                  <p className="text-sm font-medium truncate">{userName}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleCreate}>
                  Generate New Ad
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={handleLogout}
                >
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <Separator className="bg-border" />

        {/* Optional Analytics */}
        {showAnalytics && (
          <div className="px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4 text-accent" aria-hidden="true" />
                <p className="text-sm font-semibold text-foreground">
                  Performance Overview
                </p>
              </div>
              <Tabs
                value={metric}
                onValueChange={(v) => setMetric(v as MetricKey)}
                className="w-auto"
              >
                <TabsList className="grid grid-cols-3 bg-secondary/40">
                  <TabsTrigger value="views" className="text-xs sm:text-sm">
                    Views
                  </TabsTrigger>
                  <TabsTrigger value="downloads" className="text-xs sm:text-sm">
                    Downloads
                  </TabsTrigger>
                  <TabsTrigger value="engagement" className="text-xs sm:text-sm">
                    Engagement
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
              <MetricCard
                title="Total Views"
                value={Intl.NumberFormat().format(totalStats.views)}
                series={chartData.views}
                labels={chartData.labels}
                accent="views"
                ariaLabel="Views bar chart"
              />
              <MetricCard
                title="Total Downloads"
                value={Intl.NumberFormat().format(totalStats.downloads)}
                series={chartData.downloads}
                labels={chartData.labels}
                accent="downloads"
                ariaLabel="Downloads bar chart"
              />
              <MetricCard
                title="Avg. Engagement"
                value={`${totalStats.engagement}%`}
                series={chartData.engagement}
                labels={chartData.labels}
                accent="engagement"
                ariaLabel="Engagement bar chart"
              />
            </div>

            <Tabs value={metric} className="mt-4">
              <TabsContent value="views" />
              <TabsContent value="downloads" />
              <TabsContent value="engagement" />
            </Tabs>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="mt-6 space-y-4">
        {isLoading ? (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg">Your Videos</CardTitle>
              <CardDescription>Loading your library...</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            </CardContent>
          </Card>
        ) : hasVideos ? (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg">Your Videos</CardTitle>
              <CardDescription>
                Browse, preview, and manage your generated ads.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {videos.map((v) => (
                  <VideoCard
                    key={v.id}
                    video={v}
                    onView={() => onView?.(v.id)}
                    onEdit={() => onEdit?.(v.id)}
                    onDelete={() => setDeletingId(v.id)}
                    busy={busy}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          <EmptyState onCreate={handleCreate} busy={busy} />
        )}
      </div>

      {/* Delete confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={(o) => !o && setDeletingId(null)}>
        <AlertDialogContent className="bg-popover text-popover-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this video?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This action cannot be undone. The video will be permanently removed from your library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-secondary/40 hover:bg-secondary">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => deletingId && confirmDelete(deletingId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}

function VideoCard({
  video,
  onView,
  onEdit,
  onDelete,
  busy,
}: {
  video: VideoItem
  onView?: () => void
  onEdit?: () => void
  onDelete?: () => void
  busy?: boolean
}) {
  const created =
    typeof video.createdAt === "string"
      ? new Date(video.createdAt)
      : video.createdAt
  const createdStr = isNaN(created?.getTime?.() ?? NaN)
    ? ""
    : created.toLocaleDateString()

  return (
    <div className="group rounded-lg border border-border bg-card hover:bg-card/95 transition-colors overflow-hidden">
      <div className="relative aspect-video w-full overflow-hidden">
        <img
          src={video.thumbnailUrl}
          alt={`${video.title} thumbnail`}
          className="h-full w-full object-cover max-w-full"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/60 via-background/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-secondary/80 px-2 py-0.5 backdrop-blur text-xs">
          <Video className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <span className="text-foreground">{video.duration}</span>
        </div>
      </div>

      <div className="p-3 sm:p-4">
        <div className="min-w-0">
          <p className="text-foreground font-medium text-sm sm:text-base truncate">
            {video.title}
          </p>
          <p className="text-muted-foreground text-xs sm:text-sm">
            Created {createdStr}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <Stat label="Views" value={video.views ?? 0} />
            <Stat label="Downloads" value={video.downloads ?? 0} />
            <Stat label="Eng." value={`${video.engagement ?? 0}%`} />
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              className="bg-secondary/40 hover:bg-secondary text-foreground"
              onClick={onView}
              disabled={busy}
              aria-label="View video"
            >
              View
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-border text-foreground hover:bg-secondary/40"
              onClick={onEdit}
              disabled={busy}
              aria-label="Edit video"
            >
              <LayoutTemplate className="h-4 w-4 mr-1.5" aria-hidden="true" />
              Edit
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={onDelete}
              disabled={busy}
              aria-label="Delete video"
            >
              Delete
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-foreground font-medium">{value}</span>
      <span className="text-muted-foreground">{label}</span>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="relative aspect-video w-full bg-muted/40 animate-pulse" />
      <div className="p-3 sm:p-4 space-y-2">
        <div className="h-4 w-3/4 bg-muted/40 rounded animate-pulse" />
        <div className="h-3 w-1/2 bg-muted/30 rounded animate-pulse" />
        <div className="mt-2 flex items-center justify-between">
          <div className="h-4 w-24 bg-muted/30 rounded animate-pulse" />
          <div className="flex gap-2">
            <div className="h-8 w-14 bg-muted/30 rounded animate-pulse" />
            <div className="h-8 w-16 bg-muted/30 rounded animate-pulse" />
            <div className="h-8 w-16 bg-muted/30 rounded animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  )
}

function EmptyState({ onCreate, busy }: { onCreate?: () => void; busy?: boolean }) {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="items-center text-center">
        <div className="mx-auto h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center mb-2">
          <Video className="h-6 w-6 text-primary" aria-hidden="true" />
        </div>
        <CardTitle className="text-xl sm:text-2xl">Create your first video ad</CardTitle>
        <CardDescription className="max-w-[46ch]">
          You haven’t generated any ads yet. Kickstart your campaign with AdNova AI’s guided workflow.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center">
        <Button
          onClick={onCreate}
          disabled={busy}
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
        >
          <Video className="h-4 w-4" aria-hidden="true" />
          Generate New Ad
        </Button>
      </CardContent>
    </Card>
  )
}

function MetricCard({
  title,
  value,
  series,
  labels,
  accent,
  ariaLabel,
}: {
  title: string
  value: string | number
  series: number[]
  labels: string[]
  accent: "views" | "downloads" | "engagement"
  ariaLabel: string
}) {
  const max = Math.max(...series, 1)
  const color =
    accent === "views"
      ? "bg-accent"
      : accent === "downloads"
      ? "bg-primary"
      : "bg-emerald-400"

  return (
    <div className="rounded-lg border border-border bg-secondary/20 p-3 sm:p-4">
      <div className="flex items-baseline justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="text-foreground font-semibold text-base sm:text-lg">
          {value}
        </p>
      </div>
      <div
        className="mt-3 flex items-end gap-1.5 h-24"
        role="img"
        aria-label={ariaLabel}
      >
        {series.map((v, i) => {
          const h = Math.max(6, Math.round((v / max) * 96))
          return (
            <div key={i} className="flex-1 flex flex-col items-center min-w-0">
              <div
                className={cn(
                  "w-full rounded-t-sm",
                  color,
                  "transition-all duration-300"
                )}
                style={{ height: `${h}%` }}
                aria-hidden="true"
              />
              <span className="mt-1 text-[10px] text-muted-foreground">
                {labels[i]}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}