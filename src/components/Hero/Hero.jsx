import { lazy, Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Download } from "lucide-react";
import Spotlight from "./Spotlight/Spotlight";

// Spline runtime ~2 MB: ayrı bir chunk olarak, yalnızca ihtiyaç anında indirilir.
const Spline = lazy(() => import("@splinetool/react-spline"));

const SPLINE_SCENE =
  "https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode";
const CV_PATH = "/Kerem_Yildirim_CV_Yeni.pdf";

const isMobileDevice = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

/**
 * 3D sahneyi ilk boyamadan sonra başlatır:
 * - Kullanıcı etkileşime geçerse (fare, dokunma, kaydırma, klavye) hemen,
 * - aksi halde sayfa "load" olduktan kısa bir süre sonra, tarayıcı boştayken.
 * Böylece metinler ve LCP öğesi ana iş parçacığı kilitlenmeden boyanır.
 */
const useDeferredStart = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Veri tasarrufu modunda ağır 3D sahneyi hiç indirme.
    if (navigator.connection?.saveData) return;

    const events = ["pointerdown", "pointermove", "touchstart", "keydown", "wheel", "scroll"];
    let timeoutId;
    let idleId;

    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, start));
      window.removeEventListener("load", schedule);
      clearTimeout(timeoutId);
      if (idleId && "cancelIdleCallback" in window) cancelIdleCallback(idleId);
    };

    function start() {
      cleanup();
      setReady(true);
    }

    function schedule() {
      timeoutId = setTimeout(
        () => {
          if ("requestIdleCallback" in window) {
            idleId = requestIdleCallback(start, { timeout: 2000 });
          } else {
            start();
          }
        },
        isMobileDevice() ? 4000 : 3000,
      );
    }

    events.forEach((e) =>
      window.addEventListener(e, start, { once: true, passive: true }),
    );
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return cleanup;
  }, []);

  return ready;
};

// Retina/mobil ekranlarda gereksiz yüksek çözünürlükte render'ı sınırla.
const limitPixelRatio = (app) => {
  try {
    const maxDpr = isMobileDevice() ? 1 : 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    app?._renderer?.setPixelRatio?.(dpr);
    app?.requestRender?.();
  } catch {
    // Spline iç API'si değişirse varsayılan DPR ile devam et.
  }
};

const SceneFallback = () => (
  <div className="absolute inset-0 flex items-center justify-center">
    <div className="w-6 h-6 rounded-full border-2 border-neutral-300 border-t-neutral-800 dark:border-neutral-800 dark:border-t-neutral-400 animate-spin"></div>
  </div>
);

const Hero = () => {
  const { t } = useTranslation();
  const showScene = useDeferredStart();

  return (
    <div
      id="home"
      className="relative w-full min-h-screen text-neutral-900 dark:text-neutral-200 overflow-hidden flex items-center p-8 md:p-16 bg-transparent"
    >
      <Spotlight size={350} />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 w-full max-w-7xl mx-auto items-center mt-18 md:mt-0 lg:mt-0">
        <div className="lg:col-span-5 flex flex-col space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-medium tracking-widest text-neutral-500 dark:text-neutral-500 uppercase">
              {t("hero.role")}
            </span>
            <h1 className="text-4xl md:text-5xl font-light tracking-tight text-neutral-800 dark:text-neutral-100 leading-tight transition-colors duration-300">
              {t("hero.greeting")}{" "}
              <span className="font-medium text-neutral-950 dark:text-white">
                Kerem Yıldırım
              </span>
            </h1>
          </div>
          <p className="text-sm md:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-md font-light transition-colors duration-300">
            {t("hero.description")}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                document
                  .getElementById("contact")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="px-5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white dark:text-neutral-200 text-sm font-medium rounded-full border border-neutral-900 dark:border-neutral-800 transition-all duration-200 shadow-sm relative z-20 cursor-pointer"
            >
              {t("hero.contactBtn")}
            </button>
            <a
              href={CV_PATH}
              download="Kerem_Yildirim_CV.pdf"
              type="application/pdf"
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium rounded-full border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-white/10 transition-all duration-200 relative z-20"
            >
              <Download size={16} aria-hidden="true" />
              {t("hero.downloadCv")}
            </a>
          </div>
        </div>
        <div className="lg:col-span-7 w-full h-75 md:h-100 lg:h-130 z-10 overflow-hidden relative">
          {showScene && (
            <Suspense fallback={<SceneFallback />}>
              <Spline
                scene={SPLINE_SCENE}
                className="w-full h-full object-cover"
                renderOnDemand={true}
                onLoad={limitPixelRatio}
              />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
};

export default Hero;
