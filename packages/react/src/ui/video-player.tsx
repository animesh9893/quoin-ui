"use client";

import { cn } from "@animesh9893/quoin-core";
import {
  Captions,
  Download,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Spinner } from "./spinner";

export interface VideoSource {
  src: string;
  /** Shown in the quality menu, such as "1080p". */
  label: string;
}

export interface VideoCaptions {
  /** A WebVTT file. */
  src: string;
  srcLang: string;
  label: string;
}

export interface VideoChapter {
  /** Seconds from the start. */
  time: number;
  label: string;
}

export interface VideoPlayerProps extends Pick<ComponentProps<"video">, "poster" | "preload" | "crossOrigin" | "loop"> {
  /** The `<video>` element. Set `ref.current.currentTime` to jump, for example from a transcript. */
  ref?: Ref<HTMLVideoElement>;
  /** Names the player for screen readers, and shows before playback and in fullscreen. */
  title: string;
  /** One file, or several to offer a choice of quality. Leave out while the video isn't ready. */
  src?: string | ReadonlyArray<VideoSource>;
  /** Shown instead of the player while there is no `src`. */
  pending?: ReactNode;
  captions?: ReadonlyArray<VideoCaptions>;
  /** The `srcLang` of the captions to turn on from the start. */
  defaultCaptions?: string;
  /** Gaps in the seek bar, named as the pointer passes over them. */
  chapters?: ReadonlyArray<VideoChapter>;
  /** Seconds to resume from. Read once. */
  startAt?: number;
  /** A live stream: no seeking, no speed, no length. */
  live?: boolean;
  /** Adds Download to the settings menu. */
  downloadHref?: string;
  /** Width divided by height, so the page doesn't jump when the video loads. */
  aspectRatio?: number;
  /** About four times a second, and on every seek. Save it to resume later. */
  onTimeChange?: (seconds: number, duration: number) => void;
  onEnded?: () => void;
  /** Shown beside Replay when the video ends, such as a link to the next one. */
  endAction?: ReactNode;
  className?: string;
}

const SPEEDS = ["0.5", "0.75", "1", "1.25", "1.5", "2"].map((value) => ({ value, label: value === "1" ? "Normal" : `${value}×` }));
const HIDE_AFTER = 2500;

/** 75 becomes "1:15", 3675 becomes "1:01:15". */
export function formatVideoTime(seconds: number): string {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const [hours, minutes, rest] = [Math.floor(total / 3600), Math.floor(total / 60) % 60, String(total % 60).padStart(2, "0")];
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
}

const spokenTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = `${Math.floor(seconds % 60)} seconds`;
  return minutes ? `${minutes} minutes ${rest}` : rest;
};

/* Controls sit on the picture, not on the page, so they are white on black in every theme. */
const control =
  "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white outline-none transition-[background-color,scale] duration-200 ease-settle hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-white active:scale-92 aria-expanded:bg-white/18 aria-pressed:text-signal [&_svg]:size-5";

function Control({ label, shortcut, className, ...props }: ComponentProps<"button"> & { label: string; shortcut?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={cn(control, className)}
      {...props}
    />
  );
}

/**
 * An invisible native range input over our own track, so dragging, touch and keys come from the browser.
 * It is 8px wider on each side, which lines the middle of its 16px thumb up with the ends of the track.
 */
function Range({ onValueChange, children, ...props }: Omit<ComponentProps<"input">, "onChange"> & { onValueChange: (value: number) => void }) {
  return (
    <>
      <input
        type="range"
        className="peer absolute inset-y-0 -left-2 z-1 m-0 h-full w-[calc(100%+1rem)] cursor-pointer touch-none appearance-none opacity-0 disabled:cursor-default [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none"
        onChange={(event: ChangeEvent<HTMLInputElement>) => onValueChange(event.target.valueAsNumber)}
        {...props}
      />
      {children}
    </>
  );
}

const thumb =
  "pointer-events-none absolute -translate-x-1/2 rounded-full bg-white shadow-key transition-[scale] duration-300 ease-spring peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white";

function Choice({ label, options, value, onValueChange }: {
  label: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  value: string;
  onValueChange: (value: string) => void;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs text-white/70">{label}</legend>
      <div className="flex flex-wrap gap-1">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex h-7 cursor-pointer items-center rounded-md bg-white/12 px-2 text-xs font-medium transition-colors duration-200 hover:bg-white/22 has-checked:bg-white has-checked:text-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white"
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={option.value === value}
              onChange={() => onValueChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function VideoPlayer({
  ref,
  title,
  src,
  pending = "This video isn't ready yet.",
  captions = [],
  defaultCaptions = "off",
  chapters = [],
  startAt = 0,
  live = false,
  downloadHref,
  aspectRatio = 16 / 9,
  preload = "metadata",
  onTimeChange,
  onEnded,
  endAction,
  className,
  ...videoProps
}: VideoPlayerProps) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const settings = useRef<HTMLButtonElement>(null);
  const settingsId = useId();
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Where to carry on once the next file has loaded: after a quality change, a retry, or `startAt`.
  const resume = useRef<{ time: number; play: boolean } | null>(startAt > 0 ? { time: startAt, play: false } : null);

  const [status, setStatus] = useState<"idle" | "playing" | "paused" | "ended" | "error">("idle");
  const [waiting, setWaiting] = useState(false);
  const [time, setTime] = useState(startAt);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [sound, setSound] = useState({ volume: 1, muted: false });
  const [speed, setSpeed] = useState("1");
  const [quality, setQuality] = useState("0");
  const [language, setLanguage] = useState(defaultCaptions);
  const [cue, setCue] = useState("");
  const [active, setActive] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [canFloat, setCanFloat] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const sources = typeof src === "string" ? [{ src, label: "" }] : (src ?? []);
  const source = sources[Number(quality)] ?? sources[0];
  const playing = status === "playing";
  const visible = !playing || active || settingsOpen;
  const volume = sound.muted ? 0 : sound.volume;

  useImperativeHandle(ref, () => video.current!, [source === undefined]);

  useEffect(() => {
    setCanFloat(document.pictureInPictureEnabled === true);
    const onChange = () => setFullscreen(document.fullscreenElement === root.current && root.current !== null);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      clearTimeout(hideTimer.current);
    };
  }, []);

  // A cached or server-rendered video can load before React attaches its listeners.
  useEffect(() => {
    if (video.current && video.current.readyState >= 1) onLoaded();
  }, []);

  // We draw the captions ourselves, so they move up when the controls appear.
  useEffect(() => {
    const tracks = Array.from(video.current?.textTracks ?? []);
    const chosen = tracks.find((track) => track.language === language);
    for (const track of tracks) track.mode = track === chosen ? "hidden" : "disabled";
    const update = () =>
      setCue(
        Array.from(chosen?.activeCues ?? [])
          .map((item) => (item as VTTCue).getCueAsHTML().textContent)
          .join("\n"),
      );
    update();
    chosen?.addEventListener("cuechange", update);
    return () => chosen?.removeEventListener("cuechange", update);
  }, [language, source?.src]);

  // Pressing or tabbing anywhere else closes the settings.
  useEffect(() => {
    if (!settingsOpen) return;
    const close = (event: Event) => {
      const target = event.target as Element;
      if (!settings.current?.contains(target) && !document.getElementById(settingsId)?.contains(target)) setSettingsOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, [settingsOpen, settingsId]);

  function onLoaded() {
    const element = video.current!;
    setDuration(Number.isFinite(element.duration) ? element.duration : 0);
    element.playbackRate = Number(speed);
    if (resume.current) {
      element.currentTime = resume.current.time;
      if (resume.current.play) play();
      resume.current = null;
    }
  }

  function play() {
    // Browsers may refuse, for example before the first click. The pause event keeps the button right.
    video.current?.play().catch(() => {});
  }

  function toggle() {
    if (video.current?.paused) play();
    else video.current?.pause();
  }

  function seek(to: number) {
    const element = video.current;
    if (!element || live || !duration) return;
    element.currentTime = Math.min(Math.max(to, 0), duration);
    setTime(element.currentTime);
  }

  function changeVolume(next: number) {
    if (!video.current) return;
    video.current.volume = Math.min(Math.max(next, 0), 1);
    video.current.muted = next <= 0;
  }

  function toggleMuted() {
    const element = video.current;
    if (!element) return;
    if (element.volume === 0) element.volume = 0.5;
    element.muted = !element.muted;
  }

  function reload(next: { time: number; play: boolean }) {
    resume.current = next;
    video.current?.load();
  }

  function toggleCaptions() {
    setLanguage(language === "off" ? (captions[0]?.srcLang ?? "off") : "off");
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (root.current?.requestFullscreen) root.current.requestFullscreen().catch(() => {});
    else openNativeFullscreen();
  }

  /** iPhone only lets the video itself go fullscreen, with Apple's controls. Ours are gone, so the browser draws the captions. */
  function openNativeFullscreen() {
    const element = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!element?.webkitEnterFullscreen) return;
    const track = Array.from(element.textTracks).find((item) => item.mode === "hidden");
    if (track) {
      track.mode = "showing";
      element.addEventListener("webkitendfullscreen", () => (track.mode = "hidden"), { once: true });
    }
    element.webkitEnterFullscreen();
  }

  function toggleFloating() {
    if (document.pictureInPictureElement) void document.exitPictureInPicture();
    else video.current?.requestPictureInPicture().catch(() => {});
  }

  function wake() {
    setActive(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setActive(false), HIDE_AFTER);
  }

  function onKeyDown(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    if (event.ctrlKey || event.metaKey || event.altKey || status === "error") return;
    if (event.key === "Escape" && settingsOpen) {
      event.preventDefault();
      setSettingsOpen(false);
      settings.current?.focus();
      return;
    }
    // Their own inputs use the arrow keys.
    if (target.closest("[data-own-keys]")) return;
    const onButton = target.closest("button, a") !== null;
    const now = video.current?.currentTime ?? 0;
    const actions: Record<string, () => void> = {
      k: toggle,
      j: () => seek(now - 10),
      l: () => seek(now + 10),
      arrowleft: () => seek(now - 5),
      arrowright: () => seek(now + 5),
      arrowup: () => changeVolume(volume + 0.1),
      arrowdown: () => changeVolume(volume - 0.1),
      m: toggleMuted,
      f: toggleFullscreen,
      ...(captions.length > 0 && { c: toggleCaptions }),
      // Space and Enter already press the focused button.
      ...(!onButton && { " ": toggle }),
    };
    const digit = /^\d$/.test(event.key) ? () => seek((duration * Number(event.key)) / 10) : undefined;
    const action = actions[event.key.toLowerCase()] ?? digit;
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    action();
    wake();
  }

  function onSeekHover(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    setHover(Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1) * duration);
  }

  const percent = (seconds: number) => `${duration ? (Math.min(seconds, duration) / duration) * 100 : 0}%`;
  const chapterAt = (seconds: number) => chapters.findLast((chapter) => chapter.time <= seconds)?.label;
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const hasSettings = !live || sources.length > 1 || captions.length > 1 || downloadHref !== undefined;

  if (!source) {
    return (
      <div
        style={{ aspectRatio }}
        className={cn("flex w-full items-center justify-center rounded-xl bg-muted p-6 text-center text-sm text-muted-foreground shadow-well", className)}
      >
        <div className="max-w-xs text-pretty">{pending}</div>
      </div>
    );
  }

  return (
    <div
      ref={root}
      role="region"
      aria-label={title}
      tabIndex={-1}
      style={{ aspectRatio: fullscreen ? undefined : aspectRatio }}
      onKeyDownCapture={onKeyDown}
      onPointerMove={(event) => event.pointerType === "mouse" && wake()}
      onPointerLeave={(event) => event.pointerType === "mouse" && setActive(false)}
      className={cn(
        // `dark` picks the theme's dark colours, so the accent and any `endAction` stay visible on the picture.
        "group/player dark @container relative isolate w-full rounded-xl bg-black text-white shadow-card outline-none",
        fullscreen && "size-full rounded-none",
        className,
      )}
    >
      <video
        ref={video}
        src={source.src}
        preload={preload}
        playsInline
        className={cn("size-full rounded-[inherit] object-contain", !visible && "cursor-none")}
        onClick={(event) => {
          // On touch, the first tap brings the controls back and the next one hides them.
          const touch = (event.nativeEvent as globalThis.PointerEvent).pointerType === "touch";
          if (!touch || !playing) toggle();
          else if (active) setActive(false);
          else wake();
        }}
        onDoubleClick={toggleFullscreen}
        onLoadStart={() => {
          setBuffered(0);
          if (resume.current) return;
          setStatus("idle");
          setTime(0);
          setDuration(0);
        }}
        onLoadedMetadata={onLoaded}
        onDurationChange={(e) => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onPlay={() => {
          setStatus("playing");
          wake();
        }}
        onPause={() => setStatus("paused")}
        onEnded={() => {
          setStatus("ended");
          onEnded?.();
        }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onError={() => {
          setWaiting(false);
          setStatus("error");
        }}
        onTimeUpdate={(e) => {
          setTime(e.currentTarget.currentTime);
          onTimeChange?.(e.currentTarget.currentTime, e.currentTarget.duration);
        }}
        onSeeking={() => status === "ended" && setStatus("paused")}
        onProgress={(e) => {
          const ranges = e.currentTarget.buffered;
          if (ranges.length) setBuffered(ranges.end(ranges.length - 1));
        }}
        onVolumeChange={(e) => setSound({ volume: e.currentTarget.volume, muted: e.currentTarget.muted })}
        {...videoProps}
      >
        {captions.map((track) => (
          <track key={track.srcLang} kind="captions" src={track.src} srcLang={track.srcLang} label={track.label} />
        ))}
      </video>

      {status === "error" ? (
        <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[inherit] bg-black/80 p-6 text-center text-sm">
          <p>This video didn't load. Check your connection and try again.</p>
          <button
            type="button"
            className={cn(control, "w-auto gap-2 bg-white/18 px-4 font-medium")}
            onClick={() => {
              setStatus("idle");
              reload({ time, play: true });
            }}
          >
            <RotateCw /> Try again
          </button>
        </div>
      ) : (
        <>
          <span
            className={cn(
              "pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity [&_svg]:size-10",
              // Short stalls pass without a flicker.
              waiting && "opacity-100 delay-400",
            )}
          >
            {waiting && <Spinner label="Loading video" />}
          </span>

          {(status === "idle" || fullscreen) && (
            <p
              className={cn(
                "pointer-events-none absolute inset-x-0 top-0 truncate @max-md:hidden rounded-t-[inherit] bg-linear-to-b from-black/60 to-transparent px-4 pb-8 pt-3 text-sm font-medium transition-opacity duration-300",
                !visible && "opacity-0",
              )}
            >
              {title}
            </p>
          )}

          {(status === "idle" || status === "ended") && !waiting && (
            <div className={cn(
                "pointer-events-none absolute inset-0 flex flex-wrap content-center items-center justify-center gap-3 rounded-[inherit] *:pointer-events-auto",
                status === "ended" && "bg-black/55",
              )}
            >
              <button
                type="button"
                aria-label={status === "ended" ? "Replay" : "Play video"}
                onClick={play}
                className={cn(control, "size-14 rounded-full bg-black/60 shadow-float backdrop-blur-sm hover:bg-black/75 [&_svg]:size-6")}
              >
                {status === "ended" ? <RotateCcw /> : <Play className="translate-x-0.5 fill-current" />}
              </button>
              {status === "ended" && endAction}
            </div>
          )}

          {cue && (
            <p
              className={cn(
                "pointer-events-none absolute inset-x-4 bottom-4 text-center text-sm text-balance transition-[translate] duration-300 ease-settle @xl:text-lg",
                visible && "-translate-y-16",
              )}
            >
              <span className="whitespace-pre-line rounded-md bg-black/75 box-decoration-clone px-2 py-1">{cue}</span>
            </p>
          )}

          <div
            onPointerDown={wake}
            className={cn(
              "absolute inset-x-0 bottom-0 flex flex-col rounded-b-[inherit] bg-linear-to-t from-black/75 to-transparent px-2 pb-1.5 pt-10 transition-opacity duration-300",
              !visible && "pointer-events-none opacity-0 has-focus-visible:pointer-events-auto has-focus-visible:opacity-100",
            )}
          >
            {!live && (
              <div
                onPointerMove={onSeekHover}
                onPointerLeave={() => setHover(null)}
                className="group/seek relative mx-1.5 flex h-5 items-center"
              >
                <Range
                  aria-label="Position"
                  aria-valuetext={`${spokenTime(time)} of ${spokenTime(duration)}`}
                  min={0}
                  max={duration || 1}
                  step="any"
                  value={Math.min(time, duration)}
                  disabled={!duration}
                  onValueChange={seek}
                >
                  <span className="relative h-1 w-full overflow-hidden rounded-full bg-white/30 transition-[height] duration-200 ease-settle group-hover/seek:h-1.5">
                    <span className="absolute inset-y-0 left-0 bg-white/40" style={{ width: percent(buffered) }} />
                    <span className="absolute inset-y-0 left-0 bg-signal" style={{ width: percent(time) }} />
                    {duration > 0 &&
                      chapters.map(
                        (chapter) =>
                          chapter.time > 0 && (
                            <span key={chapter.time} className="absolute inset-y-0 w-0.5 bg-black" style={{ left: percent(chapter.time) }} />
                          ),
                      )}
                  </span>
                  <span className={cn(thumb, "size-3.5 group-hover/seek:scale-115")} style={{ left: percent(time) }} />
                </Range>
                {hover !== null && duration > 0 && (
                  <span
                    className="pointer-events-none absolute bottom-full mb-1 max-w-48 truncate rounded-md bg-black/80 px-2 py-1 text-xs tabular-nums"
                    // Slides from left-aligned to right-aligned, so it never leaves the player.
                    style={{ left: percent(hover), translate: `-${percent(hover)}` }}
                  >
                    {[formatVideoTime(hover), chapterAt(hover)].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center">
              <Control label={playing ? "Pause" : "Play"} shortcut="K" onClick={toggle}>
                {playing ? <Pause className="fill-current" /> : <Play className="fill-current" />}
              </Control>
              {!live && (
                <>
                  <Control label="Back 10 seconds" shortcut="J" onClick={() => seek(time - 10)}>
                    <RotateCcw />
                  </Control>
                  <Control label="Forward 10 seconds" shortcut="L" onClick={() => seek(time + 10)}>
                    <RotateCw />
                  </Control>
                </>
              )}
              {/* Phones have volume keys, and iOS ignores volume set by a page. */}
              <div className="flex items-center @max-md:hidden">
                <Control label={volume === 0 ? "Unmute" : "Mute"} shortcut="M" onClick={toggleMuted}>
                  <VolumeIcon />
                </Control>
                <div data-own-keys className="relative mx-2 flex h-9 w-14 items-center">
                  <Range
                    aria-label="Volume"
                    aria-valuetext={`${Math.round(volume * 100)}%`}
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onValueChange={changeVolume}
                  >
                    <span className="relative h-1 w-full overflow-hidden rounded-full bg-white/30">
                      <span className="absolute inset-y-0 left-0 bg-white" style={{ width: `${volume * 100}%` }} />
                    </span>
                    <span className={cn(thumb, "size-3")} style={{ left: `${volume * 100}%` }} />
                  </Range>
                </div>
              </div>
              {live ? (
                <span className="flex items-center gap-1.5 px-2 text-xs font-medium">
                  <span className="size-2 rounded-full bg-signal" /> Live
                </span>
              ) : (
                <span className="whitespace-nowrap px-1.5 text-xs tabular-nums">
                  {formatVideoTime(time)}
                  <span className="text-white/70"> / {formatVideoTime(duration)}</span>
                </span>
              )}
              <span className="min-w-0 flex-1 truncate px-2 text-xs text-white/70">
                <span className="@max-xl:hidden">{!live && chapterAt(time)}</span>
              </span>

              {captions.length > 0 && (
                <Control label="Captions" shortcut="C" aria-pressed={language !== "off"} onClick={toggleCaptions}>
                  <Captions />
                </Control>
              )}
              {hasSettings && (
                <Control
                  ref={settings}
                  label="Settings"
                  aria-expanded={settingsOpen}
                  aria-controls={settingsId}
                  onClick={() => setSettingsOpen(!settingsOpen)}
                >
                  <Settings />
                </Control>
              )}
              {canFloat && (
                <Control label="Keep on top" className="@max-md:hidden" onClick={toggleFloating}>
                  <PictureInPicture2 />
                </Control>
              )}
              <Control label={fullscreen ? "Exit fullscreen" : "Fullscreen"} shortcut="F" onClick={toggleFullscreen}>
                {fullscreen ? <Minimize /> : <Maximize />}
              </Control>
            </div>
          </div>

          {/* Inside the player rather than a page-level popup, so it also shows in fullscreen. */}
          {hasSettings && settingsOpen && (
            <div
              id={settingsId}
              data-own-keys
              role="group"
              aria-label="Settings"
              className="absolute bottom-14 right-2 flex max-h-[calc(100%-4rem)] w-64 max-w-[calc(100%-1rem)] flex-col gap-3 overflow-y-auto rounded-xl bg-black/85 p-3 text-sm shadow-float backdrop-blur-md"
            >
              {sources.length > 1 && (
                <Choice
                  label="Quality"
                  options={sources.map(({ label }, index) => ({ value: String(index), label }))}
                  value={quality}
                  onValueChange={(next) => {
                    resume.current = { time, play: playing };
                    setQuality(next);
                  }}
                />
              )}
              {!live && (
                <Choice
                  label="Speed"
                  options={SPEEDS}
                  value={speed}
                  onValueChange={(next) => {
                    setSpeed(next);
                    if (video.current) video.current.playbackRate = Number(next);
                  }}
                />
              )}
              {captions.length > 1 && (
                <Choice
                  label="Captions"
                  options={[{ value: "off", label: "Off" }, ...captions.map((c) => ({ value: c.srcLang, label: c.label }))]}
                  value={language}
                  onValueChange={setLanguage}
                />
              )}
              {downloadHref && (
                <a
                  href={downloadHref}
                  download
                  className="flex h-8 items-center gap-2 rounded-md px-2 font-medium outline-none hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-white [&_svg]:size-4"
                >
                  <Download /> Download
                </a>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
