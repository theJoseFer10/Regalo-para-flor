"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MusicTrack } from "@/lib/music";

type MusicPlaylistProps = {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  raised?: boolean;
};

const COVER_GRADIENTS = [
  "linear-gradient(135deg, #0ea5e9 0%, #1d4ed8 55%, #0f172a 100%)",
  "linear-gradient(135deg, #38bdf8 0%, #6366f1 55%, #0b1120 100%)",
  "linear-gradient(135deg, #22d3ee 0%, #2563eb 60%, #111827 100%)",
  "linear-gradient(135deg, #60a5fa 0%, #7c3aed 55%, #0b1120 100%)",
  "linear-gradient(135deg, #0ea5e9 0%, #14b8a6 60%, #0f172a 100%)",
  "linear-gradient(135deg, #93c5fd 0%, #3b82f6 50%, #1e1b4b 100%)",
];

function formatTime(seconds?: number) {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return "--:--";
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

function Equalizer({ active }: { active: boolean }) {
  return (
    <span className="flex h-4 items-end gap-[2px]" aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <span
          key={bar}
          className={`w-[3px] rounded-full bg-sky-300 ${
            active ? "music-eq-bar" : "opacity-45"
          }`}
          style={
            active
              ? {
                  height: `${[11, 16, 8][bar]}px`,
                  animationDelay: `${bar * 0.16}s`,
                }
              : { height: `${[7, 11, 6][bar]}px` }
          }
        />
      ))}
    </span>
  );
}

export default function MusicPlaylist({
  open,
  onOpen,
  onClose,
  raised = false,
}: MusicPlaylistProps) {
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [durations, setDurations] = useState<Record<string, number>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const probedRef = useRef<Set<string>>(new Set());
  const track = index === null ? null : tracks[index] ?? null;
  const loading = !loaded && !error;

  useEffect(() => {
    if (!open || tracks.length > 0 || loaded || error) return;
    let cancelled = false;
    fetch("/api/music")
      .then((response) => {
        if (!response.ok) throw new Error("No se pudo cargar la playlist");
        return response.json() as Promise<{ tracks?: MusicTrack[] }>;
      })
      .then((data) => {
        if (cancelled) return;
        const nextTracks = data.tracks ?? [];
        setTracks(nextTracks);
        setLoaded(true);
        if (nextTracks.length > 0) {
          setIndex((current) => (current === null ? 0 : current));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("No se pudo cargar la playlist.");
          setLoaded(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, tracks.length, loaded, error]);

  // Duración de cada canción para que la lista se sienta como un reproductor real.
  useEffect(() => {
    if (!open || tracks.length === 0) return;
    let cancelled = false;
    const probes: HTMLAudioElement[] = [];

    tracks.forEach((item) => {
      if (probedRef.current.has(item.id)) return;
      probedRef.current.add(item.id);
      const probe = new Audio();
      probe.preload = "metadata";
      const cleanup = () => {
        probe.removeEventListener("loadedmetadata", handleMetadata);
        probe.removeEventListener("error", handleError);
        probe.removeAttribute("src");
        probe.load();
      };
      const handleMetadata = () => {
        if (!cancelled && Number.isFinite(probe.duration)) {
          const value = probe.duration;
          setDurations((current) => {
            if (current[item.id]) return current;
            return { ...current, [item.id]: value };
          });
        }
        cleanup();
      };
      const handleError = () => cleanup();
      probe.addEventListener("loadedmetadata", handleMetadata);
      probe.addEventListener("error", handleError);
      probe.src = item.src;
      probe.load();
      probes.push(probe);
    });

    return () => {
      cancelled = true;
      probes.forEach((probe) => {
        probe.removeAttribute("src");
        probe.load();
      });
    };
  }, [open, tracks]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume, track?.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (playing) {
      const playPromise = audio.play();
      if (playPromise) playPromise.catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }, [playing, track?.id, track]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const selectTrack = useCallback(
    (nextIndex: number) => {
      if (nextIndex === index) {
        const audio = audioRef.current;
        if (audio) {
          audio.currentTime = 0;
          void audio.play();
          setPlaying(true);
        }
        return;
      }
      setIndex(nextIndex);
      setPlaying(true);
    },
    [index],
  );

  const togglePlay = useCallback(() => {
    if (!track) return;
    setPlaying((current) => !current);
  }, [track]);

  const nextTrack = useCallback(() => {
    if (tracks.length === 0) return;
    setIndex((current) => {
      if (current === null) return 0;
      return (current + 1) % tracks.length;
    });
    setPlaying(true);
  }, [tracks.length]);

  const previousTrack = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setProgress(0);
      return;
    }
    if (tracks.length === 0) return;
    setIndex((current) => {
      if (current === null) return 0;
      return (current - 1 + tracks.length) % tracks.length;
    });
    setPlaying(true);
  }, [tracks.length]);

  const seek = useCallback(
    (value: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.currentTime = value;
      setProgress(value);
    },
    [],
  );

  const miniPlayer =
    !open && track ? (
      <div
        className={`music-mini-player fixed right-4 z-50 flex max-w-[min(22rem,calc(100vw-2rem))] items-center gap-2.5 rounded-2xl border border-sky-300/25 bg-[#04101f]/92 p-2 pr-3 shadow-2xl shadow-sky-500/20 backdrop-blur-xl ${
          raised ? "top-36" : "bottom-4"
        }`}
      >
        <button
          type="button"
          onClick={onOpen}
          className="flex min-w-0 items-center gap-2.5 text-left"
          aria-label="Abrir la playlist"
        >
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-xl text-base shadow-lg shadow-sky-500/20"
            style={{ background: COVER_GRADIENTS[(index ?? 0) % COVER_GRADIENTS.length] }}
          >
            🎵
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold text-sky-50">
              {track.title}
            </span>
            <span className="block truncate text-[10px] text-sky-200/60">
              {track.artist}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={togglePlay}
          className="ml-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-sky-400 text-[#04101f] transition hover:bg-sky-300"
          aria-label={playing ? "Pausar" : "Reproducir"}
        >
          {playing ? "❚❚" : "▶"}
        </button>
      </div>
    ) : null;

  return (
    <>
      <audio
        ref={audioRef}
        src={track?.src}
        preload="metadata"
        onTimeUpdate={(event) => {
          const audio = event.currentTarget;
          setProgress(audio.currentTime);
        }}
        onLoadedMetadata={(event) => {
          const audio = event.currentTarget;
          const nextDuration = Number.isFinite(audio.duration) ? audio.duration : 0;
          setDuration(nextDuration);
          if (track) {
            setDurations((current) => ({
              ...current,
              [track.id]: nextDuration,
            }));
          }
        }}
        onEnded={nextTrack}
      />

      {miniPlayer}

      {open && (
        <div
          className="playlist-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/75 p-2 backdrop-blur-md sm:p-4 lg:p-6"
          onClick={onClose}
          role="presentation"
        >

      <section
        role="dialog"
        aria-modal="true"
        aria-label="Playlist de Melodía"
        onClick={(event) => event.stopPropagation()}
        className="playlist-shell relative flex max-h-[calc(100dvh-0.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-[1.5rem] border border-sky-300/20 bg-[#061225] shadow-[0_0_100px_rgba(56,189,248,0.28)] sm:max-h-[92dvh] sm:rounded-[2rem]"
      >
        <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 top-10 size-64 rounded-full bg-blue-600/15 blur-3xl" />

        <header className="playlist-header relative flex items-center justify-between gap-4 border-b border-sky-300/10 px-4 py-3 sm:px-7 sm:py-4">
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.35em] text-sky-300/70 sm:text-[10px]">
              Melodía · Playlist
            </p>
            <h2 className="playlist-title mt-1 text-base font-semibold tracking-tight text-sky-50 sm:text-xl">
              Nuestra banda sonora
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="playlist-close flex size-8 shrink-0 items-center justify-center rounded-full border border-sky-300/20 bg-sky-300/5 text-lg text-sky-100/70 transition hover:border-sky-300/45 hover:bg-sky-300/10 hover:text-white sm:size-9"
            aria-label="Cerrar playlist"
          >
            ×
          </button>
        </header>

        <div className="relative grid min-h-0 flex-1 gap-0 overflow-hidden lg:grid-cols-[0.85fr_1.15fr]">
          <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-sky-300/10 bg-gradient-to-br from-sky-500/15 via-blue-600/10 to-transparent p-7 lg:flex">
            <div>
              <div
                className="flex aspect-square w-full max-w-64 items-center justify-center rounded-3xl border border-sky-200/20 text-7xl shadow-2xl shadow-blue-950/60"
                style={{ background: COVER_GRADIENTS[0] }}
              >
                🎧
              </div>
              <p className="mt-6 text-[11px] uppercase tracking-[0.3em] text-sky-300/60">
                Hecha para ti
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-sky-50">
                Las canciones que te gustan
              </h3>
              <p className="mt-2 text-sm leading-6 text-sky-100/55">
                Un pequeño rincón azul para subir el volumen y quedarte un rato.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-3 text-xs text-sky-200/55">
              <span className="rounded-full border border-sky-300/20 bg-sky-300/5 px-3 py-1">
                {tracks.length} canciones
              </span>
              <span className="rounded-full border border-sky-300/20 bg-sky-300/5 px-3 py-1">
                MP3
              </span>
            </div>
          </aside>

          <div className="flex min-h-0 flex-col">
            <div className="playlist-list-head flex items-center justify-between gap-3 px-4 pb-2 pt-3 sm:px-7 sm:pt-4">
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-sky-300/55 sm:text-[11px]">
                <span>#</span>
                <span>Título</span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-sky-300/45 sm:text-[11px]">
                Duración
              </span>
            </div>

            <div className="playlist-list min-h-0 flex-1 overflow-y-auto px-2 pb-3 sm:px-4">
              {loading && (
                <div className="space-y-2 px-3 py-2">
                  {Array.from({ length: 6 }).map((_, item) => (
                    <div
                      key={item}
                      className="h-14 animate-pulse rounded-2xl bg-sky-300/5"
                    />
                  ))}
                </div>
              )}

              {!loading && error && (
                <div className="m-4 rounded-2xl border border-rose-300/20 bg-rose-400/10 p-4 text-sm text-rose-100/80">
                  {error}
                </div>
              )}

              {!loading && !error && tracks.length === 0 && (
                <div className="m-4 rounded-2xl border border-sky-300/15 bg-sky-300/5 p-4 text-sm text-sky-100/65">
                  Todavía no hay canciones en la carpeta <code>public/music</code>.
                </div>
              )}

              {!loading &&
                !error &&
                tracks.map((item, itemIndex) => {
                  const isCurrent = item.id === track?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTrack(itemIndex)}
                      aria-current={isCurrent ? "true" : undefined}
                      className={`playlist-track group flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left transition sm:gap-3 ${
                        isCurrent
                          ? "bg-sky-400/15 text-sky-50"
                          : "text-sky-100/75 hover:bg-sky-300/8 hover:text-sky-50"
                      }`}
                    >
                      <span className="flex w-5 shrink-0 justify-center text-[11px] tabular-nums text-sky-300/45">
                        {isCurrent && playing ? (
                          <Equalizer active />
                        ) : (
                          itemIndex + 1
                        )}
                      </span>
                      <span
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-base shadow-lg shadow-blue-950/30"
                        style={{
                          background:
                            COVER_GRADIENTS[itemIndex % COVER_GRADIENTS.length],
                        }}
                      >
                        🎵
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-sky-200/50">
                          {item.artist}
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] tabular-nums text-sky-200/40">
                        {formatTime(durations[item.id])}
                      </span>
                    </button>
                  );
                })}
            </div>

            <div className="playlist-player border-t border-sky-300/10 bg-[#04101f]/85 px-3 pb-3 pt-2.5 sm:px-6 sm:pb-4 sm:pt-3">
              <div className="mb-2 flex items-center gap-3">
                <span className="w-8 shrink-0 text-[10px] tabular-nums text-sky-200/40 sm:w-9">
                  {formatTime(progress)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  step={0.1}
                  value={Math.min(progress, duration || 0)}
                  onChange={(event) => seek(Number(event.target.value))}
                  className="music-range w-full"
                  aria-label="Progreso de la canción"
                />
                <span className="w-8 shrink-0 text-right text-[10px] tabular-nums text-sky-200/40 sm:w-9">
                  {formatTime(duration)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 sm:gap-3">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl text-base sm:size-11 sm:text-lg"
                    style={{
                      background:
                        COVER_GRADIENTS[(index ?? 0) % COVER_GRADIENTS.length],
                    }}
                  >
                    {playing ? "🎶" : "🎵"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-sky-50 sm:text-sm">
                      {track?.title ?? "Elige una canción"}
                    </p>
                    <p className="truncate text-[10px] text-sky-200/50 sm:text-[11px]">
                      {track?.artist ?? "Tu playlist azul"}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                  <button
                    type="button"
                    onClick={previousTrack}
                    className="flex size-8 items-center justify-center rounded-full text-sky-100/65 transition hover:bg-sky-300/10 hover:text-white sm:size-9"
                    aria-label="Canción anterior"
                  >
                    ⏮
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    disabled={!track}
                    className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-300 to-blue-500 text-base text-[#04101f] shadow-lg shadow-sky-500/25 transition hover:brightness-110 disabled:opacity-40 sm:size-11 sm:text-lg"
                    aria-label={playing ? "Pausar" : "Reproducir"}
                  >
                    {playing ? "❚❚" : "▶"}
                  </button>
                  <button
                    type="button"
                    onClick={nextTrack}
                    className="flex size-8 items-center justify-center rounded-full text-sky-100/65 transition hover:bg-sky-300/10 hover:text-white sm:size-9"
                    aria-label="Canción siguiente"
                  >
                    ⏭
                  </button>
                </div>

                <div className="hidden w-28 items-center gap-2 lg:flex">
                  <span className="text-xs text-sky-200/45" aria-hidden="true">
                    🔊
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    onChange={(event) => setVolume(Number(event.target.value))}
                    className="music-range w-full"
                    aria-label="Volumen"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        </section>
        </div>
      )}
    </>
  );
}
