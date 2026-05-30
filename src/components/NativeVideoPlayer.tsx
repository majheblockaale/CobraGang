"use client";

import { useEffect, useRef, useState } from "react";

interface NativeVideoPlayerProps {
  src: string;
  mime: string;
  poster?: string | null;
  title: string;
}

const fmtTime = (s: number): string => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${sec}`;
  return `${m}:${sec}`;
};

const NativeVideoPlayer = ({ src, mime, poster, title }: NativeVideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [theater, setTheater] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls: { destroy(): void } | null = null;
    let cancelled = false;

    const attachHls = async () => {
      const isHls = mime.includes("mpegurl") || src.endsWith(".m3u8");
      if (!isHls) {
        video.src = src;
        return;
      }
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = src;
        return;
      }
      try {
        const mod = await import("hls.js");
        if (cancelled) return;
        const Hls = mod.default;
        if (Hls.isSupported()) {
          const instance = new Hls({ enableWorker: true });
          instance.loadSource(src);
          instance.attachMedia(video);
          instance.on(Hls.Events.ERROR, (_e, data) => {
            if (data.fatal) setError("Stream playback error.");
          });
          hls = instance;
        } else {
          setError("HLS playback is not supported in this browser.");
        }
      } catch {
        setError("Failed to initialise HLS playback.");
      }
    };

    void attachHls();

    return () => {
      cancelled = true;
      hls?.destroy();
    };
  }, [src, mime]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTime = () => setTime(video.currentTime);
    const onDur = () => setDuration(video.duration);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onErr = () => setError("Unable to load video source.");
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("durationchange", onDur);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("error", onErr);
    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("durationchange", onDur);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("error", onErr);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  };

  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const v = Number(e.target.value);
    video.currentTime = v;
    setTime(v);
  };

  const onVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const v = Number(e.target.value);
    video.volume = v;
    setVolume(v);
    if (v > 0 && muted) {
      video.muted = false;
      setMuted(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen();
  };

  return (
    <div
      ref={containerRef}
      className={
        theater
          ? "relative w-full aspect-video bg-black rounded-none border-y border-white/5"
          : "relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-white/5"
      }
    >
      <video
        ref={videoRef}
        poster={poster ?? undefined}
        playsInline
        preload="metadata"
        className="absolute inset-0 w-full h-full"
        onClick={togglePlay}
        aria-label={title}
      />

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
        <input
          type="range"
          min={0}
          max={Number.isFinite(duration) && duration > 0 ? duration : 0}
          step={0.1}
          value={time}
          onChange={onSeek}
          aria-label="Seek"
          className="w-full accent-accent"
        />
        <div className="mt-2 flex items-center gap-3 text-xs text-ink-200">
          <button
            type="button"
            onClick={togglePlay}
            className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 transition"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 transition"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? "Unmute" : "Mute"}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={onVolume}
            aria-label="Volume"
            className="w-24 accent-accent"
          />
          <span className="tabular-nums">
            {fmtTime(time)} / {fmtTime(duration)}
          </span>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={() => setTheater((v) => !v)}
              className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 transition"
            >
              {theater ? "Exit theater" : "Theater"}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 transition"
            >
              Fullscreen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NativeVideoPlayer;
