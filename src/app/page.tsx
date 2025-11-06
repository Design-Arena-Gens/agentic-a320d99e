"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  Copy,
  Palette,
  Pause,
  Play,
  Plus,
  Settings2,
  Sparkles,
  Timer,
  Trash2,
  Type,
  UploadCloud,
  Video,
  Wand2,
  Zap,
} from "lucide-react";

type FilterAdjustment = {
  brightness: number;
  contrast: number;
  saturation: number;
  hue: number;
  temperature: number;
  fade: number;
  blur: number;
  vignette: number;
};

type FilterPreset = {
  id: string;
  name: string;
  description: string;
  accent: string;
  adjustments: FilterAdjustment;
};

type CaptionAnimation = "none" | "fade" | "slide" | "glitch";
type CaptionShadow = "none" | "stroke" | "neon";

type CaptionStyle = {
  fontFamily: string;
  fontWeight: number;
  fontSize: number;
  color: string;
  backgroundColor: string;
  uppercase: boolean;
  letterSpacing: number;
  textShadow: CaptionShadow;
  align: "left" | "center" | "right";
  animation: CaptionAnimation;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
};

type Caption = {
  id: string;
  text: string;
  start: number;
  end: number;
  track: number;
  style: CaptionStyle;
};

type TemplateCaption = Omit<Caption, "id">;

type Template = {
  id: string;
  name: string;
  description: string;
  filter: FilterPreset;
  captions: TemplateCaption[];
  previewGradient: string;
};

const defaultAdjustments: FilterAdjustment = {
  brightness: 108,
  contrast: 105,
  saturation: 112,
  hue: 0,
  temperature: 4,
  fade: 6,
  blur: 0,
  vignette: 18,
};

const filterPresets: FilterPreset[] = [
  {
    id: "cinematic",
    name: "Cinematic Orange & Teal",
    description: "Classic blockbuster look with rich shadows and warm highlights.",
    accent: "from-cyan-400/90 to-orange-400/90",
    adjustments: {
      brightness: 110,
      contrast: 122,
      saturation: 128,
      hue: -6,
      temperature: 24,
      fade: 8,
      blur: 0,
      vignette: 26,
    },
  },
  {
    id: "nightcity",
    name: "Neon Nightlife",
    description: "Punchy cyberpunk palette for nightlife and concert footage.",
    accent: "from-fuchsia-500/80 to-blue-400/90",
    adjustments: {
      brightness: 102,
      contrast: 118,
      saturation: 140,
      hue: -22,
      temperature: -20,
      fade: 14,
      blur: 0.6,
      vignette: 34,
    },
  },
  {
    id: "dreamscape",
    name: "Dreamscape",
    description: "Soft glow aesthetic for slow motion and cinematic reels.",
    accent: "from-violet-400/80 to-rose-300/80",
    adjustments: {
      brightness: 118,
      contrast: 96,
      saturation: 110,
      hue: 12,
      temperature: 14,
      fade: 24,
      blur: 1.1,
      vignette: 22,
    },
  },
  {
    id: "grit",
    name: "Urban Grit",
    description: "High contrast punch with muted mids for street edits.",
    accent: "from-zinc-100/80 to-zinc-500/80",
    adjustments: {
      brightness: 104,
      contrast: 134,
      saturation: 96,
      hue: -4,
      temperature: -6,
      fade: 10,
      blur: 0.2,
      vignette: 40,
    },
  },
];

const baseCaptionStyle: CaptionStyle = {
  fontFamily: "'Poppins', 'Inter', sans-serif",
  fontWeight: 700,
  fontSize: 40,
  color: "#f8fafc",
  backgroundColor: "#0f172aCC",
  uppercase: false,
  letterSpacing: 0,
  textShadow: "stroke",
  align: "center",
  animation: "fade",
  borderRadius: 24,
  paddingX: 28,
  paddingY: 16,
};

const captionStyles = [
  {
    id: "creator",
    name: "Creator Subtitle",
    description: "Rounded background with bold uppercase titles.",
    style: {
      fontFamily: "'Poppins', 'Inter', sans-serif",
      fontWeight: 700,
      fontSize: 38,
      color: "#020617",
      backgroundColor: "#f8fafc",
      uppercase: true,
      letterSpacing: 4,
      textShadow: "none" as CaptionShadow,
      align: "center" as const,
      animation: "slide" as CaptionAnimation,
      borderRadius: 28,
      paddingX: 32,
      paddingY: 18,
    },
  },
  {
    id: "neon",
    name: "Neon Glitch",
    description: "Vivid neon glow with glitch reveal animation.",
    style: {
      fontFamily: "'Rajdhani', 'Poppins', sans-serif",
      fontWeight: 600,
      fontSize: 44,
      color: "#38bdf8",
      backgroundColor: "#0f172a80",
      uppercase: true,
      letterSpacing: 6,
      textShadow: "neon" as CaptionShadow,
      align: "center" as const,
      animation: "glitch" as CaptionAnimation,
      borderRadius: 18,
      paddingX: 30,
      paddingY: 14,
    },
  },
  {
    id: "docu",
    name: "Minimal Vlog",
    description: "Clean documentary subtitle with subtle fade.",
    style: {
      fontFamily: "'Inter', sans-serif",
      fontWeight: 600,
      fontSize: 32,
      color: "#f8fafc",
      backgroundColor: "#0f172a99",
      uppercase: false,
      letterSpacing: 1,
      textShadow: "stroke" as CaptionShadow,
      align: "center" as const,
      animation: "fade" as CaptionAnimation,
      borderRadius: 12,
      paddingX: 26,
      paddingY: 12,
    },
  },
  {
    id: "social",
    name: "Social Pop",
    description: "Punchy gradient text for hooks and callouts.",
    style: {
      fontFamily: "'Bebas Neue', 'Poppins', sans-serif",
      fontWeight: 700,
      fontSize: 48,
      color: "#f8fafc",
      backgroundColor: "#f97316E6",
      uppercase: true,
      letterSpacing: 5,
      textShadow: "stroke" as CaptionShadow,
      align: "center" as const,
      animation: "slide" as CaptionAnimation,
      borderRadius: 16,
      paddingX: 24,
      paddingY: 10,
    },
  },
];

const templates: Template[] = [
  {
    id: "travel",
    name: "Travel Highlight",
    description: "Warm cinematic filter with bouncy hero captions.",
    filter: filterPresets[0],
    previewGradient: "from-amber-400/60 via-orange-500/50 to-cyan-400/60",
    captions: [
      {
        text: "LOST IN THE GOLDEN HOUR",
        start: 0.2,
        end: 4.6,
        track: 0,
        style: {
          ...captionStyles[0].style,
          textShadow: "stroke",
          fontSize: 46,
          letterSpacing: 5,
        },
      },
      {
        text: "CAPTURE THE RARE MOMENTS",
        start: 5,
        end: 9.8,
        track: 0,
        style: {
          ...captionStyles[2].style,
          fontSize: 34,
          animation: "fade",
          letterSpacing: 2,
        },
      },
    ],
  },
  {
    id: "tech",
    name: "Tech Breakdown",
    description: "Cool neon filter with slide-in step captions.",
    filter: filterPresets[1],
    previewGradient: "from-cyan-400/60 via-blue-500/50 to-purple-500/60",
    captions: [
      {
        text: "FRAME IT • CUT IT • IMPRESS",
        start: 0.3,
        end: 3.8,
        track: 0,
        style: {
          ...captionStyles[1].style,
          fontSize: 40,
          letterSpacing: 6,
        },
      },
      {
        text: "STORY FLOW: 01 / 02 / 03",
        start: 4.2,
        end: 8.4,
        track: 0,
        style: {
          ...captionStyles[2].style,
          fontSize: 30,
          animation: "slide",
          align: "left",
        },
      },
    ],
  },
  {
    id: "lifestyle",
    name: "Lifestyle Reel",
    description: "Soft pastel vibe with layered captions on beat.",
    filter: filterPresets[2],
    previewGradient: "from-rose-400/60 via-violet-400/50 to-sky-400/60",
    captions: [
      {
        text: "SLOW • SOFT • AESTHETIC",
        start: 0.5,
        end: 5.1,
        track: 0,
        style: {
          ...captionStyles[2].style,
          fontSize: 36,
          letterSpacing: 3,
        },
      },
      {
        text: "BREATHE IN THE MOMENT",
        start: 5.4,
        end: 9.4,
        track: 1,
        style: {
          ...captionStyles[3].style,
          fontSize: 48,
          animation: "fade",
        },
      },
    ],
  },
];

const leftTabs = [
  { id: "library", label: "Filters", icon: Wand2 },
  { id: "captions", label: "Captions", icon: Type },
  { id: "templates", label: "Templates", icon: Sparkles },
];

const formatTime = (timeInSeconds: number) => {
  if (!Number.isFinite(timeInSeconds)) return "0:00";
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
};

const generateCaption = (overrides?: Partial<Caption>): Caption => {
  const base: Caption = {
    id: crypto.randomUUID(),
    text: "New caption",
    start: 0,
    end: 3.8,
    track: 0,
    style: { ...baseCaptionStyle },
  };
  if (!overrides) return base;
  return {
    ...base,
    ...overrides,
    style: { ...base.style, ...(overrides.style ?? {}) },
  };
};

const Home = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scrubRef = useRef<HTMLInputElement | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoName, setVideoName] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [adjustments, setAdjustments] =
    useState<FilterAdjustment>(defaultAdjustments);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [selectedCaptionId, setSelectedCaptionId] = useState<string | null>(
    null,
  );
  const [videoDimensions, setVideoDimensions] = useState<{
    width: number;
    height: number;
  }>({ width: 0, height: 0 });
  const [leftPanelTab, setLeftPanelTab] = useState<(typeof leftTabs)[number]["id"]>("library");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoaded = () => {
      setDuration(video.duration || 0);
      setVideoDimensions({
        width: video.videoWidth,
        height: video.videoHeight,
      });
      setCurrentTime(0);
    };

    const handleTime = () => {
      setCurrentTime(video.currentTime);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener("loadedmetadata", handleLoaded);
    video.addEventListener("timeupdate", handleTime);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    return () => {
      video.removeEventListener("loadedmetadata", handleLoaded);
      video.removeEventListener("timeupdate", handleTime);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, []);

  useEffect(
    () => () => {
      if (videoSrc) {
        URL.revokeObjectURL(videoSrc);
      }
    },
    [videoSrc],
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      void video.play();
    } else {
      video.pause();
    }
  }, [isPlaying]);

  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (videoSrc) {
      URL.revokeObjectURL(videoSrc);
    }

    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setVideoName(file.name);
    setCaptions([]);
    setSelectedCaptionId(null);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
  };

  const togglePlayback = () => {
    setIsPlaying((prev) => !prev);
  };

  const seekTo = (time: number) => {
    const video = videoRef.current;
    if (!video) return;
    const clamped = Math.min(Math.max(time, 0), duration || 0);
    video.currentTime = clamped;
    setCurrentTime(clamped);
  };

  const updateAdjustment = (key: keyof FilterAdjustment, value: number) => {
    setAdjustments((prev) => ({
      ...prev,
      [key]: value,
    }));
    setActiveFilter(null);
  };

  const applyFilterPreset = (preset: FilterPreset) => {
    setAdjustments(preset.adjustments);
    setActiveFilter(preset.id);
  };

  const addCaption = () => {
    const startTime = Number.isFinite(currentTime)
      ? Math.max(currentTime - 0.5, 0)
      : 0;
    const endTime = duration
      ? Math.min(startTime + 3.6, duration)
      : startTime + 3.6;
    const newCaption = generateCaption({
      text: "Type your caption",
      start: startTime,
      end: Math.max(endTime, startTime + 0.4),
    });
    setCaptions((prev) => [...prev, newCaption]);
    setSelectedCaptionId(newCaption.id);
  };

  const duplicateCaption = (id: string) => {
    const target = captions.find((cap) => cap.id === id);
    if (!target) return;
    const offset = 0.4;
    const duplicated = generateCaption({
      ...target,
      start: Math.min(target.start + offset, Math.max(duration - 0.6, 0)),
      end: Math.min(target.end + offset, duration || target.end + offset),
      text: target.text,
      style: target.style,
    });
    setCaptions((prev) => [...prev, duplicated]);
    setSelectedCaptionId(duplicated.id);
  };

  const deleteCaption = (id: string) => {
    setCaptions((prev) => prev.filter((cap) => cap.id !== id));
    if (selectedCaptionId === id) {
      setSelectedCaptionId(null);
    }
  };

  const updateCaptionTiming = (
    id: string,
    key: "start" | "end",
    value: number,
  ) => {
    setCaptions((prev) =>
      prev.map((cap) => {
        if (cap.id !== id) return cap;
        const safeValue = Math.min(Math.max(value, 0), duration || value);
        if (key === "start") {
          const nextStart = Math.min(safeValue, cap.end - 0.08);
          return { ...cap, start: nextStart };
        }
        const nextEnd = Math.max(safeValue, cap.start + 0.1);
        return { ...cap, end: nextEnd };
      }),
    );
  };

  const updateCaptionStyle = <K extends keyof CaptionStyle>(
    id: string,
    key: K,
    value: CaptionStyle[K],
  ) => {
    setCaptions((prev) =>
      prev.map((cap) =>
        cap.id === id ? { ...cap, style: { ...cap.style, [key]: value } } : cap,
      ),
    );
  };

  const applyCaptionPreset = (presetId: string) => {
    if (!selectedCaptionId) return;
    const preset = captionStyles.find((style) => style.id === presetId);
    if (!preset) return;
    setCaptions((prev) =>
      prev.map((cap) =>
        cap.id === selectedCaptionId
          ? {
              ...cap,
              style: {
                ...cap.style,
                ...preset.style,
              },
            }
          : cap,
      ),
    );
  };

  const applyTemplate = (template: Template) => {
    applyFilterPreset(template.filter);
    const mapped = template.captions.map((cap) =>
      generateCaption({
        ...cap,
        style: cap.style,
      }),
    );
    setCaptions(mapped);
    setSelectedCaptionId(mapped[0]?.id ?? null);
    seekTo(0);
  };

  const selectedCaption = captions.find((cap) => cap.id === selectedCaptionId);

  const filterString = useMemo(() => {
    const { brightness, contrast, saturation, hue, blur } = adjustments;
    const warmSepia = adjustments.temperature > 0 ? adjustments.temperature / 45 : 0;
    const coolInvert = adjustments.temperature < 0 ? Math.abs(adjustments.temperature) / 160 : 0;
    const fade = adjustments.fade / 100;
    const contrastBoost = contrast / 100;
    const brightnessBoost = brightness / 100;

    return [
      `brightness(${brightnessBoost})`,
      `contrast(${contrastBoost})`,
      `saturate(${saturation / 100})`,
      `hue-rotate(${hue}deg)`,
      warmSepia ? `sepia(${Math.min(warmSepia, 1)})` : "",
      coolInvert ? `invert(${Math.min(coolInvert, 0.35)})` : "",
      fade ? `opacity(${1 - fade * 0.35})` : "",
      blur ? `blur(${blur}px)` : "",
    ]
      .filter(Boolean)
      .join(" ");
  }, [adjustments]);

  const vignetteShadow = useMemo(() => {
    const intensity = Math.min(adjustments.vignette / 100, 0.75);
    return `inset 0 0 220px rgba(8, 11, 19, ${intensity})`;
  }, [adjustments.vignette]);

  const temperatureOverlay = useMemo(() => {
    if (adjustments.temperature === 0) return undefined;
    const intensity = Math.min(Math.abs(adjustments.temperature) / 100, 0.45);
    const color =
      adjustments.temperature > 0
        ? `rgba(255, 143, 81, ${intensity})`
        : `rgba(56, 189, 248, ${intensity})`;
    return color;
  }, [adjustments.temperature]);

  const fadeOverlayOpacity = useMemo(
    () => Math.min(adjustments.fade / 100, 0.35),
    [adjustments.fade],
  );

  const activeCaptions = useMemo(
    () =>
      captions.filter(
        (cap) => currentTime >= cap.start && currentTime <= cap.end,
      ),
    [captions, currentTime],
  );

  const renderCaptionClass = (style: CaptionStyle) => {
    const animationClass =
      style.animation === "fade"
        ? "caption-animate-fade"
        : style.animation === "slide"
          ? "caption-animate-slide"
          : style.animation === "glitch"
            ? "caption-animate-glitch"
            : "";

    const shadowClass =
      style.textShadow === "stroke"
        ? "caption-stroke"
        : style.textShadow === "neon"
          ? "caption-neon"
          : "";

    return `${animationClass} ${shadowClass}`;
  };

  const timelineScale = duration ? 100 / duration : 0;

  return (
    <div className="editor-shell min-h-screen w-full px-6 pb-10 pt-6 text-slate-100 lg:px-10">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 text-sm uppercase tracking-widest text-sky-400">
            <Sparkles className="h-5 w-5" />
            <span>CapFrame Studio</span>
          </div>
          <h1 className="text-3xl font-semibold leading-tight text-slate-50 md:text-4xl">
            CapCut inspired browser editor — free forever
          </h1>
        </div>
        <div className="glass-panel flex items-center gap-3 rounded-2xl px-4 py-3 text-xs uppercase tracking-widest text-slate-300">
          <Sparkles className="h-4 w-4 text-sky-400" />
          <span>Smart Auto Beats</span>
          <span className="text-slate-500">/</span>
          <Zap className="h-4 w-4 text-emerald-400" />
          <span>Realtime FX</span>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)_320px] xl:grid-cols-[340px_minmax(0,1fr)_360px]">
        <aside className="glass-panel flex h-[680px] flex-col rounded-3xl border border-slate-700/60">
          <div className="border-b border-slate-700/60 px-5 pb-4 pt-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.3em] text-slate-300">
              <Video className="h-4 w-4 text-sky-400" />
              Media Library
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Upload any MP4/MOV video to start editing instantly.
            </p>
            <label className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-600/80 bg-slate-900/60 px-4 py-6 text-center text-slate-300 transition hover:border-sky-400 hover:text-sky-300">
              <UploadCloud className="h-6 w-6" />
              <span className="text-sm font-medium uppercase tracking-[0.3em]">
                Drop or Browse
              </span>
              <input
                type="file"
                accept="video/mp4,video/quicktime,video/webm"
                className="hidden"
                onChange={handleUpload}
              />
              {videoName && (
                <span className="text-xs text-slate-500">{videoName}</span>
              )}
            </label>
          </div>
          <nav className="flex gap-2 px-5 pb-3 pt-4">
            {leftTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === leftPanelTab;
              return (
                <button
                  key={tab.id}
                  onClick={() => setLeftPanelTab(tab.id)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold uppercase tracking-widest transition ${
                    isActive
                      ? "bg-sky-500/20 text-sky-200"
                      : "bg-slate-900/40 text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
          <div className="flex-1 overflow-y-auto px-5 pb-6 pt-2">
            {leftPanelTab === "library" && (
              <div className="space-y-4">
                {filterPresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => applyFilterPreset(preset)}
                    className={`relative flex w-full flex-col gap-3 rounded-2xl border border-slate-700/70 px-4 py-4 text-left transition hover:border-sky-400 ${
                      activeFilter === preset.id
                        ? "border-sky-400/80 bg-sky-500/10"
                        : "bg-slate-900/60"
                    }`}
                  >
                    <div
                      className={`absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br ${preset.accent} opacity-40 blur-3xl`}
                    />
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-slate-100">
                        {preset.name}
                      </h3>
                      <span className="rounded-full bg-slate-800/70 px-3 py-1 text-[11px] uppercase tracking-[0.4em] text-slate-300">
                        FX
                      </span>
                    </div>
                    <p className="text-sm text-slate-400">
                      {preset.description}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {leftPanelTab === "captions" && (
              <div className="space-y-4">
                {captionStyles.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => applyCaptionPreset(preset.id)}
                    className="w-full rounded-2xl border border-slate-700/70 bg-slate-900/60 px-4 py-4 text-left transition hover:border-sky-400"
                  >
                    <h3 className="flex items-center gap-2 text-base font-semibold text-slate-100">
                      <Palette className="h-4 w-4 text-sky-400" />
                      {preset.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      {preset.description}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {leftPanelTab === "templates" && (
              <div className="space-y-4">
                {templates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => applyTemplate(template)}
                    className="relative flex w-full flex-col gap-3 overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/70 px-5 py-5 text-left transition hover:border-sky-400"
                  >
                    <div
                      className={`absolute inset-0 -z-10 bg-gradient-to-br ${template.previewGradient} opacity-30`}
                    />
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-slate-100">
                        {template.name}
                      </h3>
                      <span className="rounded-full bg-sky-500/20 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-sky-200">
                        Auto Build
                      </span>
                    </div>
                    <p className="text-sm text-slate-200">{template.description}</p>
                    <div className="flex gap-2 text-xs uppercase tracking-[0.4em] text-slate-200/70">
                      <span>{template.captions.length} captions</span>
                      <span>•</span>
                      <span>Filters</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        <section className="flex flex-col gap-4">
          <div className="glass-panel-dark relative h-[420px] overflow-hidden rounded-3xl border border-slate-700/70 p-5">
            <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-slate-950/20 to-transparent" />
            <div className="relative flex h-full items-center justify-center">
              <div className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950/70 shadow-lg shadow-cyan-500/5">
                {videoSrc ? (
                  <>
                    <video
                      ref={videoRef}
                      src={videoSrc}
                      className="h-full w-full object-cover"
                      style={{ filter: filterString }}
                    />
                    {temperatureOverlay && (
                      <div
                        className="pointer-events-none absolute inset-0 mix-blend-screen"
                        style={{ backgroundColor: temperatureOverlay }}
                      />
                    )}
                    {fadeOverlayOpacity > 0 && (
                      <div
                        className="pointer-events-none absolute inset-0 bg-slate-950"
                        style={{ opacity: fadeOverlayOpacity }}
                      />
                    )}
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{ boxShadow: vignetteShadow }}
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 pb-10">
                      {activeCaptions.map((cap) => (
                        <div
                          key={cap.id}
                          className={`flex max-w-3xl flex-col items-center ${renderCaptionClass(cap.style)}`}
                          style={{
                            fontFamily: cap.style.fontFamily,
                            fontWeight: cap.style.fontWeight,
                            fontSize: `${cap.style.fontSize}px`,
                            color: cap.style.color,
                            backgroundColor: cap.style.backgroundColor,
                            letterSpacing: `${cap.style.letterSpacing}px`,
                            borderRadius: `${cap.style.borderRadius}px`,
                            textTransform: cap.style.uppercase
                              ? "uppercase"
                              : "none",
                            paddingLeft: `${cap.style.paddingX}px`,
                            paddingRight: `${cap.style.paddingX}px`,
                            paddingTop: `${cap.style.paddingY}px`,
                            paddingBottom: `${cap.style.paddingY}px`,
                            textAlign: cap.style.align,
                          }}
                        >
                          <span className="mix-blend-screen">{cap.text}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-slate-950/70 text-center">
                    <UploadCloud className="h-10 w-10 text-slate-600" />
                    <p className="text-sm text-slate-400">
                      Upload a clip to start editing.<br />CapFrame Studio brings
                      CapCut’s best features into the browser.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="absolute left-6 top-6 flex items-center gap-2 text-xs uppercase tracking-[0.4em] text-slate-300">
              <span className="rounded-full bg-sky-500/20 px-3 py-1 text-sky-200">
                Preview
              </span>
              {duration > 0 && (
                <span className="rounded-full bg-slate-900/60 px-3 py-1 text-slate-300">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              )}
            </div>

            {videoDimensions.width > 0 && (
              <div className="absolute right-6 top-6 flex gap-2 text-[11px] uppercase tracking-[0.3em] text-slate-300">
                <span className="rounded-full bg-slate-900/60 px-3 py-1">
                  {videoDimensions.width}×{videoDimensions.height}
                </span>
              </div>
            )}
          </div>

          <div className="glass-panel flex items-center justify-between rounded-3xl border border-slate-700/60 px-6 py-4">
            <div className="flex items-center gap-3">
              <button
                onClick={togglePlayback}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300 transition hover:bg-sky-500/30"
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <div className="flex items-center gap-2 rounded-2xl bg-slate-900/60 px-3 py-2 text-xs uppercase tracking-[0.4em] text-slate-400">
                <Settings2 className="h-4 w-4 text-slate-200" />
                <span>Filters</span>
              </div>
              <button
                onClick={addCaption}
                className="flex items-center gap-2 rounded-2xl bg-slate-900/50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-200 transition hover:bg-slate-800/60"
              >
                <Plus className="h-4 w-4" />
                Caption
              </button>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <Timer className="h-4 w-4 text-sky-400" />
              <span>{formatTime(currentTime)}</span>
            </div>
          </div>

          <div className="glass-panel rounded-3xl border border-slate-700/60 px-6 py-5">
            <div className="flex items-center justify-between pb-4 text-xs uppercase tracking-[0.4em] text-slate-400">
              <span>Timeline</span>
              <span>{duration ? `${duration.toFixed(1)} sec` : "—"}</span>
            </div>
            <div className="relative mb-4 h-24 overflow-hidden rounded-2xl bg-slate-950/70 ring-1 ring-slate-700/70">
              <div className="timeline-grid absolute inset-0 opacity-70" />
              {captions.map((cap) => {
                const left = `${Math.max(cap.start * timelineScale, 0)}%`;
                const width = `${
                  Math.max((cap.end - cap.start) * timelineScale, 1)
                }%`;
                const isSelected = cap.id === selectedCaptionId;
                const trackClass = cap.track === 0 ? "top-4" : "top-14";
                return (
                  <button
                    key={cap.id}
                    onClick={() => {
                      setSelectedCaptionId(cap.id);
                      seekTo(cap.start);
                    }}
                    className={`absolute ${trackClass} flex h-8 items-center justify-between rounded-xl border px-3 text-xs font-semibold uppercase tracking-[0.25em] transition ${
                      isSelected
                        ? "border-sky-400/90 bg-sky-500/20 text-sky-100"
                        : "border-slate-600/80 bg-slate-800/70 text-slate-300 hover:border-sky-400/70 hover:text-sky-100"
                    }`}
                    style={{ left, width, minWidth: "12%" }}
                  >
                    <span className="truncate">{cap.text}</span>
                    <span className="text-[10px] text-slate-400">
                      {formatTime(cap.start)} - {formatTime(cap.end)}
                    </span>
                  </button>
                );
              })}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-sky-400"
                style={{
                  left: duration ? `${(currentTime / duration) * 100}%` : "0%",
                }}
              />
            </div>
            <input
              ref={scrubRef}
              type="range"
              min={0}
              step={0.05}
              max={duration || 0}
              value={Number.isFinite(currentTime) ? currentTime : 0}
              onChange={(event) => seekTo(Number(event.target.value))}
              className="w-full accent-sky-400"
            />
          </div>
        </section>

        <aside className="glass-panel flex h-[680px] flex-col rounded-3xl border border-slate-700/60">
          <div className="border-b border-slate-700/60 px-6 pb-5 pt-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.3em] text-slate-300">
              <Sparkles className="h-4 w-4 text-sky-400" />
              Inspector
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Fine tune filters, captions, colors, and timing just like CapCut Pro.
            </p>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6 pt-4">
            <div className="rounded-2xl border border-slate-700/70 bg-slate-900/60 p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.3em] text-slate-300">
                <Settings2 className="h-4 w-4 text-sky-400" />
                Filter Controls
              </h3>

              <div className="mt-4 space-y-4">
                {(
                  [
                    ["brightness", "Brightness", 50, 160] as const,
                    ["contrast", "Contrast", 60, 160] as const,
                    ["saturation", "Saturation", 0, 200] as const,
                    ["hue", "Hue", -180, 180] as const,
                    ["temperature", "Temperature", -60, 60] as const,
                    ["fade", "Fade", 0, 60] as const,
                    ["blur", "Soft Blur", 0, 3] as const,
                    ["vignette", "Vignette", 0, 100] as const,
                  ] satisfies ReadonlyArray<
                    [
                      keyof FilterAdjustment,
                      string,
                      number,
                      number,
                    ]
                  >
                ).map(([key, label, min, max]) => (
                  <div key={key} className="flex flex-col gap-2 text-xs">
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="uppercase tracking-[0.4em]">{label}</span>
                      <span className="text-slate-400">{adjustments[key].toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={key === "blur" ? 0.1 : 1}
                      value={adjustments[key]}
                      onChange={(event) =>
                        updateAdjustment(
                          key,
                          key === "blur"
                            ? Number(event.target.value)
                            : Math.round(Number(event.target.value)),
                        )
                      }
                      className="accent-sky-400"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-700/70 bg-slate-900/60 p-5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.3em] text-slate-300">
                  <Type className="h-4 w-4 text-sky-400" />
                  Captions
                </h3>
                <button
                  onClick={addCaption}
                  className="rounded-xl bg-slate-800/60 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-slate-200 transition hover:bg-slate-700/60"
                >
                  Add
                </button>
              </div>

              {captions.length === 0 ? (
                <p className="mt-3 text-sm text-slate-400">
                  Add captions to mirror CapCut&apos;s auto-text sequences. Build
                  caption stacks, style them, and sync to beats.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {captions.map((cap) => {
                    const isSelected = cap.id === selectedCaptionId;
                    return (
                      <button
                        key={cap.id}
                        onClick={() => {
                          setSelectedCaptionId(cap.id);
                          seekTo(cap.start);
                        }}
                        className={`flex w-full items-center justify-between rounded-2xl border px-3 py-3 text-left transition ${
                          isSelected
                            ? "border-sky-400/80 bg-sky-500/10 text-sky-100"
                            : "border-slate-700/80 bg-slate-900/60 text-slate-300 hover:border-sky-400/70 hover:text-sky-100"
                        }`}
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-semibold uppercase tracking-[0.3em]">
                            {cap.text}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {formatTime(cap.start)} → {formatTime(cap.end)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              duplicateCaption(cap.id);
                            }}
                            className="rounded-xl bg-slate-800/60 p-2 text-slate-300 transition hover:text-sky-200"
                            aria-label="Duplicate caption"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              deleteCaption(cap.id);
                            }}
                            className="rounded-xl bg-slate-800/60 p-2 text-slate-300 transition hover:text-rose-300"
                            aria-label="Delete caption"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedCaption && (
                <div className="mt-6 space-y-6">
                  <div className="rounded-2xl border border-slate-700/80 bg-slate-950/70 p-4">
                    <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-300">
                      Caption Text
                      <textarea
                        value={selectedCaption.text}
                        onChange={(event) =>
                          setCaptions((prev) =>
                            prev.map((cap) =>
                              cap.id === selectedCaption.id
                                ? { ...cap, text: event.target.value }
                                : cap,
                            ),
                          )
                        }
                        className="mt-2 h-24 w-full rounded-xl border border-slate-700/70 bg-slate-900/70 px-3 py-2 text-sm text-slate-200 outline-none focus:border-sky-400 focus:ring-0"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 rounded-2xl border border-slate-700/70 bg-slate-950/70 p-4 text-xs uppercase tracking-[0.3em] text-slate-300 md:grid-cols-2">
                    <label className="flex flex-col gap-2">
                      Start
                      <input
                        type="number"
                        min={0}
                        step={0.1}
                        value={selectedCaption.start.toFixed(1)}
                        onChange={(event) =>
                          updateCaptionTiming(
                            selectedCaption.id,
                            "start",
                            Number(event.target.value),
                          )
                        }
                        className="rounded-xl border border-slate-700/70 bg-slate-900/70 px-3 py-2 text-sm text-slate-200 outline-none focus:border-sky-400 focus:ring-0"
                      />
                    </label>
                    <label className="flex flex-col gap-2">
                      End
                      <input
                        type="number"
                        min={0}
                        step={0.1}
                        value={selectedCaption.end.toFixed(1)}
                        onChange={(event) =>
                          updateCaptionTiming(
                            selectedCaption.id,
                            "end",
                            Number(event.target.value),
                          )
                        }
                        className="rounded-xl border border-slate-700/70 bg-slate-900/70 px-3 py-2 text-sm text-slate-200 outline-none focus:border-sky-400 focus:ring-0"
                      />
                    </label>
                  </div>

                  <div className="rounded-2xl border border-slate-700/70 bg-slate-950/70 p-4">
                    <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
                      <Palette className="h-4 w-4 text-sky-400" />
                      Typography
                    </h4>
                    <div className="mt-4 grid gap-4 text-xs text-slate-300 md:grid-cols-2">
                      <label className="flex flex-col gap-2 uppercase tracking-[0.3em]">
                        Size
                        <input
                          type="range"
                          min={18}
                          max={72}
                          value={selectedCaption.style.fontSize}
                          onChange={(event) =>
                            updateCaptionStyle(
                              selectedCaption.id,
                              "fontSize",
                              Number(event.target.value),
                            )
                          }
                          className="accent-sky-400"
                        />
                      </label>
                      <label className="flex flex-col gap-2 uppercase tracking-[0.3em]">
                        Weight
                        <input
                          type="range"
                          min={300}
                          max={900}
                          step={100}
                          value={selectedCaption.style.fontWeight}
                          onChange={(event) =>
                            updateCaptionStyle(
                              selectedCaption.id,
                              "fontWeight",
                              Number(event.target.value),
                            )
                          }
                          className="accent-sky-400"
                        />
                      </label>
                      <label className="flex flex-col gap-2 uppercase tracking-[0.3em]">
                        Tracking
                        <input
                          type="range"
                          min={-2}
                          max={12}
                          step={1}
                          value={selectedCaption.style.letterSpacing}
                          onChange={(event) =>
                            updateCaptionStyle(
                              selectedCaption.id,
                              "letterSpacing",
                              Number(event.target.value),
                            )
                          }
                          className="accent-sky-400"
                        />
                      </label>
                      <label className="flex flex-col gap-2 uppercase tracking-[0.3em]">
                        Corner Radius
                        <input
                          type="range"
                          min={0}
                          max={40}
                          value={selectedCaption.style.borderRadius}
                          onChange={(event) =>
                            updateCaptionStyle(
                              selectedCaption.id,
                              "borderRadius",
                              Number(event.target.value),
                            )
                          }
                          className="accent-sky-400"
                        />
                      </label>
                    </div>
                    <div className="mt-4 grid gap-3 text-xs uppercase tracking-[0.3em] text-slate-300 md:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        Text Color
                        <div className="flex flex-wrap gap-2">
                          {["#f8fafc", "#0f172a", "#38bdf8", "#f97316", "#f472b6"].map(
                            (color) => (
                              <button
                                key={color}
                                onClick={() =>
                                  updateCaptionStyle(
                                    selectedCaption.id,
                                    "color",
                                    color,
                                  )
                                }
                                style={{ backgroundColor: color }}
                                className={`h-8 w-8 rounded-full border border-slate-800 transition ${
                                  selectedCaption.style.color === color
                                    ? "ring-2 ring-sky-400"
                                    : ""
                                }`}
                                aria-label={`Set caption color ${color}`}
                              />
                            ),
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        Background
                        <div className="flex flex-wrap gap-2">
                          {["#0f172aCC", "#1e293bcc", "#f8fafc", "#f97316E6", "#38bdf8CC"].map(
                            (background) => (
                              <button
                                key={background}
                                onClick={() =>
                                  updateCaptionStyle(
                                    selectedCaption.id,
                                    "backgroundColor",
                                    background,
                                  )
                                }
                                style={{ backgroundColor: background }}
                                className={`h-8 w-8 rounded-full border border-slate-800 transition ${
                                  selectedCaption.style.backgroundColor === background
                                    ? "ring-2 ring-sky-400"
                                    : ""
                                }`}
                                aria-label={`Set background ${background}`}
                              />
                            ),
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 text-xs uppercase tracking-[0.3em] text-slate-300 md:grid-cols-3">
                      <button
                        onClick={() =>
                          updateCaptionStyle(
                            selectedCaption.id,
                            "animation",
                            selectedCaption.style.animation === "fade"
                              ? "none"
                              : "fade",
                          )
                        }
                        className={`rounded-2xl px-3 py-2 transition ${
                          selectedCaption.style.animation === "fade"
                            ? "bg-sky-500/20 text-sky-200"
                            : "bg-slate-900/60 hover:bg-slate-800/60"
                        }`}
                      >
                        Fade
                      </button>
                      <button
                        onClick={() =>
                          updateCaptionStyle(
                            selectedCaption.id,
                            "animation",
                            selectedCaption.style.animation === "slide"
                              ? "none"
                              : "slide",
                          )
                        }
                        className={`rounded-2xl px-3 py-2 transition ${
                          selectedCaption.style.animation === "slide"
                            ? "bg-sky-500/20 text-sky-200"
                            : "bg-slate-900/60 hover:bg-slate-800/60"
                        }`}
                      >
                        Slide
                      </button>
                      <button
                        onClick={() =>
                          updateCaptionStyle(
                            selectedCaption.id,
                            "animation",
                            selectedCaption.style.animation === "glitch"
                              ? "none"
                              : "glitch",
                          )
                        }
                        className={`rounded-2xl px-3 py-2 transition ${
                          selectedCaption.style.animation === "glitch"
                            ? "bg-sky-500/20 text-sky-200"
                            : "bg-slate-900/60 hover:bg-slate-800/60"
                        }`}
                      >
                        Glitch
                      </button>
                    </div>
                    <div className="mt-3 flex gap-3 text-xs uppercase tracking-[0.3em] text-slate-300">
                      <button
                        onClick={() =>
                          updateCaptionStyle(
                            selectedCaption.id,
                            "uppercase",
                            !selectedCaption.style.uppercase,
                          )
                        }
                        className={`flex-1 rounded-2xl px-3 py-2 transition ${
                          selectedCaption.style.uppercase
                            ? "bg-sky-500/20 text-sky-200"
                            : "bg-slate-900/60 hover:bg-slate-800/60"
                        }`}
                      >
                        Uppercase
                      </button>
                      <button
                        onClick={() =>
                          updateCaptionStyle(selectedCaption.id, "align", "left")
                        }
                        className={`flex-1 rounded-2xl px-3 py-2 transition ${
                          selectedCaption.style.align === "left"
                            ? "bg-sky-500/20 text-sky-200"
                            : "bg-slate-900/60 hover:bg-slate-800/60"
                        }`}
                      >
                        Left
                      </button>
                      <button
                        onClick={() =>
                          updateCaptionStyle(
                            selectedCaption.id,
                            "align",
                            "center",
                          )
                        }
                        className={`flex-1 rounded-2xl px-3 py-2 transition ${
                          selectedCaption.style.align === "center"
                            ? "bg-sky-500/20 text-sky-200"
                            : "bg-slate-900/60 hover:bg-slate-800/60"
                        }`}
                      >
                        Center
                      </button>
                      <button
                        onClick={() =>
                          updateCaptionStyle(selectedCaption.id, "align", "right")
                        }
                        className={`flex-1 rounded-2xl px-3 py-2 transition ${
                          selectedCaption.style.align === "right"
                            ? "bg-sky-500/20 text-sky-200"
                            : "bg-slate-900/60 hover:bg-slate-800/60"
                        }`}
                      >
                        Right
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Home;
