import { useEffect, useRef, useState } from "react";

/**
 * Fareyi takip eden yumuşak ışık efekti.
 * framer-motion yerine requestAnimationFrame + transform kullanır:
 * ek kütüphane yok, layout tetiklemeyen (compositor-only) animasyon.
 */
const Spotlight = ({ className = "", size = 100, stiffness = 0.15 }) => {
  const containerRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;

    // Dokunmatik cihazlarda hover efekti yok; dinleyici de ekleme.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    parent.style.position = "relative";
    parent.style.overflow = "hidden";

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId = null;

    const render = () => {
      current.x += (target.x - current.x) * stiffness;
      current.y += (target.y - current.y) * stiffness;
      el.style.transform = `translate3d(${current.x - size / 2}px, ${current.y - size / 2}px, 0)`;

      if (
        Math.abs(target.x - current.x) > 0.5 ||
        Math.abs(target.y - current.y) > 0.5
      ) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    };

    const handleMouseMove = (event) => {
      const { left, top } = parent.getBoundingClientRect();
      target.x = event.clientX - left;
      target.y = event.clientY - top;
      if (rafId === null) rafId = requestAnimationFrame(render);
    };
    const handleEnter = (event) => {
      const { left, top } = parent.getBoundingClientRect();
      // İlk girişte ışığı imlecin olduğu yerden başlat (köşeden kaymasın).
      current.x = target.x = event.clientX - left;
      current.y = target.y = event.clientY - top;
      render();
      setIsHovered(true);
    };
    const handleLeave = () => setIsHovered(false);

    parent.addEventListener("mousemove", handleMouseMove, { passive: true });
    parent.addEventListener("mouseenter", handleEnter);
    parent.addEventListener("mouseleave", handleLeave);

    return () => {
      parent.removeEventListener("mousemove", handleMouseMove);
      parent.removeEventListener("mouseenter", handleEnter);
      parent.removeEventListener("mouseleave", handleLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [size, stiffness]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 top-0 rounded-full blur-2xl transition-opacity duration-500 will-change-transform
        bg-neutral-900/10 mix-blend-multiply dark:bg-white/30 dark:mix-blend-screen
        ${isHovered ? "opacity-100" : "opacity-0"} ${className}`}
      style={{ width: size, height: size, zIndex: 5 }}
    />
  );
};

export default Spotlight;
