"use client"

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Video as VideoIcon,
  MonitorPlay,
  CirclePause,
  Forward,
  Scaling,
  FileVideo2,
  Youtube,
  MonitorSpeaker,
  Captions,
} from "lucide-react"

type MusicOption = {
  id: string
  label: string
  previewToneHz: number
}

type TransitionOption = {
  id: string
  label: string
}

export interface VideoPreviewAndCustomizationProps {
  className?: string
  style?: React.CSSProperties
  initialVideoSrc?: string
  initialScript?: string
  musicOptions?: MusicOption[]
  transitionOptions?: TransitionOption[]
  onSave?: (payload: {
    script: string
    musicId: string | null
    transitionId: string | null
  }) => Promise<void> | void
  onDownload?: () => Promise<void> | void
  onPublish?: (platform: "instagram" | "youtube" | "facebook" | "tiktok") => Promise<void> | void
  isProcessing?: boolean
}

const DEFAULT_MUSIC: MusicOption[] = [
  { id: "ambient-soft", label: "Ambient Soft", previewToneHz: 440 },
  { id: "uplift-beat", label: "Uplift Beat", previewToneHz: 523.25 },
  { id: "cinematic", label: "Cinematic", previewToneHz: 392 },
]

const DEFAULT_TRANSITIONS: TransitionOption[] = [
  { id: "fade", label: "Fade" },
  { id: "slide", label: "Slide" },
  { id: "zoom", label: "Zoom" },
]

export default function VideoPreviewAndCustomization({
  className,
  style,
  initialVideoSrc,
  initialScript = "Welcome to your generated video script. You can edit this text to refine narration or captions. Changes are previewed in real-time.",
  musicOptions = DEFAULT_MUSIC,
  transitionOptions = DEFAULT_TRANSITIONS,
  onSave,
  onDownload,
  onPublish,
  isProcessing = false,
}: VideoPreviewAndCustomizationProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const editorRef = useRef<HTMLTextAreaElement | null>(null)

  const [script, setScript] = useState<string>(initialScript)
  const [displayScript, setDisplayScript] = useState<string>(initialScript)
  const [videoSrc, setVideoSrc] = useState<string | undefined>(initialVideoSrc)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [duration, setDuration] = useState<number>(0)
  const [currentTime, setCurrentTime] = useState<number>(0)
  const [volume, setVolume] = useState<number>(0.8)
  const [muted, setMuted] = useState<boolean>(false)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const [musicId, setMusicId] = useState<string | null>(null)
  const [transitionId, setTransitionId] = useState<string | null>(null)
  const [localProcessing, setLocalProcessing] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [captionsOn, setCaptionsOn] = useState<boolean>(true)

  // Derived states
  const isBusy = isProcessing || localProcessing

  // Keep the displayed script in sync (simulate "real-time preview update")
  useEffect(() => {
    const id = window.setTimeout(() => {
      setDisplayScript(script)
    }, 120) // subtle debounce for smoother typing
    return () => window.clearTimeout(id)
  }, [script])

  // Setup video event listeners
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const onLoaded = () => {
      setDuration(video.duration || 0)
      setError(null)
    }
    const onTime = () => setCurrentTime(video.currentTime || 0)
    const onEnded = () => setIsPlaying(false)
    const onError = () => setError("Failed to load the video. Please try again.")

    video.addEventListener("loadedmetadata", onLoaded)
    video.addEventListener("timeupdate", onTime)
    video.addEventListener("ended", onEnded)
    video.addEventListener("error", onError)

    return () => {
      video.removeEventListener("loadedmetadata", onLoaded)
      video.removeEventListener("timeupdate", onTime)
      video.removeEventListener("ended", onEnded)
      video.removeEventListener("error", onError)
    }
  }, [videoSrc])

  // Volume control
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.volume = muted ? 0 : volume
  }, [volume, muted])

  // Fullscreen tracking
  useEffect(() => {
    if (typeof document === "undefined") return
    const onFsChange = () => {
      const fsElement =
        document.fullscreenElement ||
        // @ts-expect-error webkit ms prefixes are not in TS lib
        document.webkitFullscreenElement ||
        // @ts-expect-error
        document.mozFullScreenElement ||
        // @ts-expect-error
        document.msFullscreenElement
      setIsFullscreen(!!fsElement)
    }
    document.addEventListener("fullscreenchange", onFsChange)
    // @ts-expect-error
    document.addEventListener("webkitfullscreenchange", onFsChange)
    // @ts-expect-error
    document.addEventListener("mozfullscreenchange", onFsChange)
    // @ts-expect-error
    document.addEventListener("MSFullscreenChange", onFsChange)
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange)
      // @ts-expect-error
      document.removeEventListener("webkitfullscreenchange", onFsChange)
      // @ts-expect-error
      document.removeEventListener("mozfullscreenchange", onFsChange)
      // @ts-expect-error
      document.removeEventListener("MSFullscreenChange", onFsChange)
    }
  }, [])

  const togglePlay = useCallback(async () => {
    const video = videoRef.current
    if (!video) return
    try {
      if (video.paused) {
        await video.play()
        setIsPlaying(true)
      } else {
        video.pause()
        setIsPlaying(false)
      }
    } catch {
      toast.error("Playback failed. Your browser may have blocked autoplay.")
    }
  }, [])

  const seek = useCallback((time: number) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = Math.min(Math.max(time, 0), duration || 0)
  }, [duration])

  const skip = useCallback((delta: number) => {
    seek(currentTime + delta)
  }, [currentTime, seek])

  const handleProgressChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseFloat(e.target.value)
      seek(val)
    },
    [seek]
  )

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value)
    setVolume(val)
    if (val > 0 && muted) setMuted(false)
  }, [muted])

  const handleToggleMute = useCallback(() => {
    setMuted((m) => !m)
  }, [])

  const formatTime = useCallback((t: number) => {
    if (!Number.isFinite(t)) return "0:00"
    const minutes = Math.floor(t / 60)
    const seconds = Math.floor(t % 60)
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }, [])

  const copyScript = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(displayScript)
      toast.success("Script copied to clipboard")
    } catch {
      toast.error("Copy failed")
    }
  }, [displayScript])

  const focusEditor = useCallback(() => {
    editorRef.current?.focus()
    editorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [])

  // Simulate preview processing when settings change
  useEffect(() => {
    if (!musicId && !transitionId) return
    setLocalProcessing(true)
    const id = window.setTimeout(() => {
      setLocalProcessing(false)
      toast.success("Preview updated")
    }, 500)
    return () => window.clearTimeout(id)
  }, [musicId, transitionId, script])

  const previewMusic = useCallback(
    async (opt: MusicOption | null) => {
      if (typeof window === "undefined") return
      if (!opt) return
      try {
        // Browser-safe simple tone preview (no external files)
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
        const oscillator = ctx.createOscillator()
        const gain = ctx.createGain()
        oscillator.type = "sine"
        oscillator.frequency.value = opt.previewToneHz
        gain.gain.value = 0.07
        oscillator.connect(gain)
        gain.connect(ctx.destination)
        oscillator.start()
        setTimeout(() => {
          oscillator.stop()
          ctx.close()
        }, 900)
        toast.message(`Previewing: ${opt.label}`)
      } catch {
        toast.error("Audio preview not supported in this browser.")
      }
    },
    []
  )

  const handleSave = useCallback(async () => {
    try {
      setLocalProcessing(true)
      await new Promise((r) => setTimeout(r, 600))
      if (onSave) {
        await onSave({ script, musicId, transitionId })
      }
      toast.success("Changes saved")
    } catch {
      toast.error("Save failed. Please try again.")
    } finally {
      setLocalProcessing(false)
    }
  }, [onSave, script, musicId, transitionId])

  const handleDownload = useCallback(async () => {
    try {
      setLocalProcessing(true)
      await new Promise((r) => setTimeout(r, 400))
      if (onDownload) {
        await onDownload()
      } else if (videoSrc) {
        // Attempt to trigger a download of the video source
        const a = document.createElement("a")
        a.href = videoSrc
        a.download = "adnova-video.mp4"
        document.body.appendChild(a)
        a.click()
        a.remove()
      }
      toast.success("Download started")
    } catch {
      toast.error("Download failed")
    } finally {
      setLocalProcessing(false)
    }
  }, [onDownload, videoSrc])

  const handlePublish = useCallback(
    async (platform: "instagram" | "youtube" | "facebook" | "tiktok") => {
      try {
        setLocalProcessing(true)
        await new Promise((r) => setTimeout(r, 700))
        if (onPublish) {
          await onPublish(platform)
        }
        toast.success(`Published to ${platform.charAt(0).toUpperCase() + platform.slice(1)}`)
      } catch {
        toast.error(`Publish to ${platform} failed`)
      } finally {
        setLocalProcessing(false)
      }
    },
    [onPublish]
  )

  const progressPct = useMemo(() => {
    if (!duration) return 0
    return Math.min(100, Math.max(0, (currentTime / duration) * 100))
  }, [currentTime, duration])

  return (
    <section
      ref={containerRef}
      className={cn(
        "w-full max-w-full bg-card text-foreground rounded-lg border border-[--color-border-subtle] p-4 sm:p-6",
        "shadow-[0_10px_30px_rgba(0,0,0,0.25)]",
        className
      )}
      style={style}
      aria-busy={isBusy}
    >
      <div className="flex flex-col gap-6 md:gap-8">
        {/* Top actions */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight truncate">
              Preview & Customize
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Review your generated video, refine the script, add music and transitions, then export.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              className="bg-secondary text-secondary-foreground hover:bg-secondary/80"
              onClick={handleSave}
              disabled={isBusy}
            >
              Save
            </Button>
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleDownload}
              disabled={isBusy}
            >
              <FileVideo2 className="mr-2 h-4 w-4" aria-hidden />
              Download MP4
            </Button>
          </div>
        </div>

        {/* Main split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          {/* Left: Video player and script preview */}
          <div className="min-w-0 flex flex-col gap-4">
            <div className="relative rounded-lg overflow-hidden bg-[--color-popover] border border-[--color-border-subtle]">
              <div className="relative aspect-video bg-black">
                {(!videoSrc || error) && (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    <div className="flex flex-col items-center">
                      <VideoIcon className="h-10 w-10 mb-2 text-[--color-icon]" aria-hidden />
                      <span className="text-sm">
                        {error ? "Video unavailable" : "No video source provided"}
                      </span>
                    </div>
                  </div>
                )}
                <video
                  ref={videoRef}
                  className="h-full w-full"
                  src={videoSrc}
                  preload="metadata"
                  playsInline
                  aria-label="Video preview"
                />
              </div>

              {/* Controls */}
              <div className="flex flex-col gap-2 p-3 border-t border-[--color-border-subtle] bg-[rgba(21,26,49,0.85)] backdrop-blur">
                {/* Progress */}
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-12 tabular-nums">
                    {formatTime(currentTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    step={0.01}
                    value={currentTime}
                    onChange={handleProgressChange}
                    className="w-full accent-[--color-primary] [--range:--color-primary] h-2 rounded-md bg-[--color-border-subtle]"
                    aria-label="Seek"
                  />
                  <span className="text-xs text-muted-foreground w-12 text-right tabular-nums">
                    {formatTime(duration)}
                  </span>
                </div>

                {/* Buttons */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="bg-secondary hover:bg-secondary/80"
                      onClick={togglePlay}
                      aria-label={isPlaying ? "Pause" : "Play"}
                      disabled={!videoSrc || !!error || isBusy}
                    >
                      {isPlaying ? (
                        <>
                          <CirclePause className="mr-2 h-4 w-4" aria-hidden />
                          Pause
                        </>
                      ) : (
                        <>
                          <MonitorPlay className="mr-2 h-4 w-4" aria-hidden />
                          Play
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="bg-secondary hover:bg-secondary/80"
                      onClick={() => skip(-5)}
                      aria-label="Rewind 5 seconds"
                      disabled={!videoSrc || !!error || isBusy}
                    >
                      -5s
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="bg-secondary hover:bg-secondary/80"
                      onClick={() => skip(5)}
                      aria-label="Forward 5 seconds"
                      disabled={!videoSrc || !!error || isBusy}
                    >
                      <Forward className="mr-2 h-4 w-4" aria-hidden />
                      5s
                    </Button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className={cn(
                        "inline-flex items-center gap-2 text-sm rounded-md px-2.5 py-1.5",
                        "bg-secondary hover:bg-secondary/80 transition-colors",
                        "focus:outline-none focus:ring-2 focus:ring-ring"
                      )}
                      aria-pressed={muted}
                      aria-label={muted ? "Unmute" : "Mute"}
                    >
                      <MonitorSpeaker className="h-4 w-4" aria-hidden />
                      <span className="hidden sm:inline">{muted ? "Muted" : "Volume"}</span>
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={muted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-28 accent-[--color-primary] h-2 rounded-md bg-[--color-border-subtle]"
                      aria-label="Volume"
                    />
                    <button
                      type="button"
                      onClick={() => setCaptionsOn((v) => !v)}
                      className={cn(
                        "inline-flex items-center gap-2 text-sm rounded-md px-2.5 py-1.5",
                        captionsOn ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-secondary/80",
                        "transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
                      )}
                      aria-pressed={captionsOn}
                    >
                      <Captions className="h-4 w-4" aria-hidden />
                      <span className="hidden sm:inline">Captions</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!containerRef.current) return
                        const el = containerRef.current.querySelector(".aspect-video") as HTMLElement | null
                        if (!el) return
                        try {
                          // @ts-expect-error vendor prefixes
                          if (el.requestFullscreen) await el.requestFullscreen()
                          // @ts-expect-error
                          else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen()
                          // @ts-expect-error
                          else if (el.msRequestFullscreen) await el.msRequestFullscreen()
                        } catch {
                          toast.error("Fullscreen not supported.")
                        }
                      }}
                      className="inline-flex items-center gap-2 text-sm rounded-md px-2.5 py-1.5 bg-secondary hover:bg-secondary/80 focus:outline-none focus:ring-2 focus:ring-ring"
                      aria-pressed={isFullscreen}
                      aria-label="Toggle Fullscreen"
                    >
                      <Scaling className="h-4 w-4" aria-hidden />
                      <span className="hidden sm:inline">Fullscreen</span>
                    </button>
                  </div>
                </div>

                {/* Processing bar */}
                {isBusy && (
                  <div className="w-full h-1 rounded bg-[--color-border-subtle] overflow-hidden">
                    <div
                      className="h-full w-1/3 bg-primary animate-[progress_1.2s_linear_infinite]"
                      style={{ transform: `translateX(${progressPct}%)` }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Script display below player */}
            <div className="rounded-lg border border-[--color-border-subtle] bg-popover p-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-base font-semibold">Generated Script</h4>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="bg-secondary hover:bg-secondary/80"
                    onClick={copyScript}
                  >
                    Copy
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="bg-secondary hover:bg-secondary/80"
                    onClick={focusEditor}
                  >
                    Edit
                  </Button>
                </div>
              </div>
              <p className="mt-2 text-foreground/90 whitespace-pre-wrap break-words">
                {displayScript}
              </p>
            </div>
          </div>

          {/* Right: Customization panel */}
          <div className="min-w-0 flex flex-col gap-5">
            <div className="rounded-lg border border-[--color-border-subtle] bg-popover p-4">
              <Label htmlFor="script" className="text-sm text-foreground">
                Script Editor
              </Label>
              <Textarea
                id="script"
                ref={editorRef}
                className="mt-2 h-40 resize-y bg-card text-foreground placeholder:text-muted-foreground"
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="Edit your narration or captions here..."
                aria-describedby="script-help"
              />
              <p id="script-help" className="text-xs text-muted-foreground mt-2">
                Changes appear in the preview below the player.
              </p>
            </div>

            <div className="rounded-lg border border-[--color-border-subtle] bg-popover p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <Label className="text-sm text-foreground">Background Music</Label>
                  <Select
                    onValueChange={(val) => {
                      const next = musicOptions.find((m) => m.id === val) || null
                      setMusicId(next?.id ?? null)
                      if (next) previewMusic(next)
                    }}
                    value={musicId ?? undefined}
                  >
                    <SelectTrigger className="mt-2 bg-card">
                      <SelectValue placeholder="Select track" />
                    </SelectTrigger>
                    <SelectContent>
                      {musicOptions.map((opt) => (
                        <SelectItem key={opt.id} value={opt.id}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-2">
                    Preview plays a short tone indicating selection.
                  </p>
                </div>

                <div className="min-w-0">
                  <Label className="text-sm text-foreground">Transition Style</Label>
                  <Select
                    onValueChange={(val) => {
                      const t = transitionOptions.find((x) => x.id === val) || null
                      setTransitionId(t?.id ?? null)
                    }}
                    value={transitionId ?? undefined}
                  >
                    <SelectTrigger className="mt-2 bg-card">
                      <SelectValue placeholder="Choose transition" />
                    </SelectTrigger>
                    <SelectContent>
                      {transitionOptions.map((opt) => (
                        <SelectItem key={opt.id} value={opt.id}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-2">
                    Applied to scene changes in the exported video.
                  </p>
                </div>
              </div>
            </div>

            {/* Export / Publish */}
            <div className="rounded-lg border border-[--color-border-subtle] bg-popover p-4">
              <h4 className="text-base font-semibold">Export & Publish</h4>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={handleDownload}
                  disabled={isBusy}
                >
                  <FileVideo2 className="mr-2 h-4 w-4" aria-hidden />
                  Download MP4
                </Button>
                <Button
                  className="bg-[#FF0000] text-white hover:bg-[#e60000]"
                  onClick={() => handlePublish("youtube")}
                  disabled={isBusy}
                >
                  <Youtube className="mr-2 h-4 w-4" aria-hidden />
                  Publish to YouTube
                </Button>
                <Button
                  className="bg-[#C13584] text-white hover:bg-[#a62d73]"
                  onClick={() => handlePublish("instagram")}
                  disabled={isBusy}
                >
                  Publish to Instagram
                </Button>
                <Button
                  className="bg-[#1877F2] text-white hover:bg-[#0f6ae0]"
                  onClick={() => handlePublish("facebook")}
                  disabled={isBusy}
                >
                  Publish to Facebook
                </Button>
                <Button
                  className="bg-[#010101] text-white hover:bg-black/80"
                  onClick={() => handlePublish("tiktok")}
                  disabled={isBusy}
                >
                  Publish to TikTok
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Publishing uses your connected accounts. You can review the post before it goes live.
              </p>
            </div>

            {/* Helpful hint */}
            <div className="rounded-md border border-[--color-border-subtle] bg-card p-3">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[--color-accent]/20">
                  <VideoIcon className="h-4 w-4 text-[--color-icon]" aria-hidden />
                </div>
                <p className="text-sm text-muted-foreground">
                  Tip: Keep your script concise for social platforms. Aim for short, impactful sentences.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer status */}
        {error ? (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 text-destructive-foreground px-4 py-3"
          >
            {error}
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="min-w-0 truncate">
              {videoSrc ? "Video ready for preview." : "Add a video source to preview playback."}
            </span>
            <span className="tabular-nums">{formatTime(currentTime)} / {formatTime(duration)}</span>
          </div>
        )}
      </div>
    </section>
  )
}