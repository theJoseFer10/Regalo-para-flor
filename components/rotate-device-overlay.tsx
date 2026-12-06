"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: "landscape") => Promise<void>;
};

function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );

  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query],
  );

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export default function RotateDeviceOverlay() {
  const isPhone = useMediaQuery("(pointer: coarse) and (max-width: 1024px)");
  const isPortrait = useMediaQuery("(orientation: portrait)");
  const isStandalone = useMediaQuery("(display-mode: standalone)");
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!isPhone || !isPortrait || !isStandalone) return;
    try {
      const orientation = window.screen.orientation as LockableOrientation;
      if (orientation.lock) {
        void orientation.lock("landscape").catch(() => {});
      }
    } catch {
      // Sin bloqueo automático disponible.
    }
  }, [isPhone, isPortrait, isStandalone]);

  const requestLandscape = useCallback(async () => {
    try {
      const root = document.documentElement;
      if (!document.fullscreenElement && root.requestFullscreen) {
        await root.requestFullscreen();
      }
    } catch {
      // Algunos navegadores no permiten pantalla completa; se ignora.
    }

    try {
      const orientation = window.screen.orientation as LockableOrientation;
      await orientation.lock?.("landscape");
    } catch {
      // En navegador normal el bloqueo solo funciona en pantalla completa o PWA.
    }
  }, []);

  if (!isPhone || !isPortrait || dismissed) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gira tu teléfono para ver la experiencia en horizontal"
      className="rotate-overlay fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-[#040814]/95 px-6 text-center text-white backdrop-blur-md"
    >
      <div className="rotate-device-icon flex size-20 items-center justify-center rounded-[1.6rem] border border-sky-300/30 bg-sky-400/10 text-4xl shadow-[0_0_60px_rgba(56,189,248,0.25)]">
        📱
      </div>

      <div>
        <p className="text-[10px] font-medium uppercase tracking-[0.42em] text-sky-300/70">
          Mejor en horizontal
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-sky-50">
          Gira tu teléfono
        </h2>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-white/55">
          Tu pequeño universo se disfruta mejor en horizontal. Gira el
          dispositivo o toca el botón para intentarlo automáticamente.
        </p>
      </div>

      <div className="flex w-full max-w-xs flex-col gap-2">
        <button
          type="button"
          onClick={requestLandscape}
          className="w-full rounded-full bg-gradient-to-r from-sky-300 via-cyan-300 to-blue-400 px-5 py-3 text-sm font-semibold text-[#04101f] shadow-lg shadow-sky-500/25 transition hover:brightness-110 active:scale-[0.98]"
        >
          Poner en horizontal
        </button>
        {isStandalone && (
          <p className="text-[10px] leading-4 text-sky-200/40">
            Modo aplicación instalada: la orientación puede bloquearse
            automáticamente.
          </p>
        )}
      </div>

      <p className="text-[10px] text-white/30">
        Si tu navegador no lo permite, gira el teléfono manualmente.
      </p>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="rounded-full border border-white/10 px-4 py-2 text-[11px] font-medium text-white/45 transition hover:border-white/25 hover:text-white/70"
      >
        Continuar en vertical
      </button>
    </div>
  );
}
