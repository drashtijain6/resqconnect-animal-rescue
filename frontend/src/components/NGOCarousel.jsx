import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const DEFAULT_IMAGES = [
  {
    // 1: Birds — Rescue close-up
    url: "/images/bird.jpg",

    alt: "Rescued bird close-up",
    text: "Rescued bird — Wings of hope",
    message:
      "When one wing heals, a whole song returns — your kindness gives them flight again.",
    credit: "Photo: Filip Mroz / Unsplash",
  },
  {
    // 2: Marine — Sea turtle care
    url: "/images/marine.jpg",

    alt: "Sea turtle being cared for",
    text: "Sea turtle rescue — Gentle hands for the ocean",
    message: "Every gentle touch helps a shell carry hope back to the sea.",
    credit: "Photo: Paul Owens / Unsplash",
  },
  {
    // 3: Pets — Puppy / adoptable

    url: "/images/cat1.jpg",
    alt: "Adoptable puppy portrait",
    text: "Ready for a home — A tail that can’t wait to wag for you",
    message: "One small paw, one big promise — bring home a lifetime of love.",
    credit: "Photo: Unsplash contributor",
  },
  {
    // 4: Wildlife — Small species close-up
    url: "/images/cow.jpg",

    alt: "Small rescued animal close-up",
    text: "Small & mighty — Every life deserves a second chance",
    message: "Tiny hearts, enormous courage — they deserve warmth and care.",
    credit: "Photo: Myriam Zilles / Unsplash",
  },
  {
    // 5: Vet / Volunteer in action
    url: "/images/vet-volunteer.jpg",

    alt: "Volunteer helping an animal",
    text: "Frontline care — Compassion in motion",
    message:
      "Hands that heal, hearts that never give up — they're caring because you care.",
    credit: "Photo: Shane Rounce / Unsplash",
  },
  {
    // 6: Bird in flight — release / recovery
    url: "/images/freedom.jpg",

    alt: "Bird in flight",
    text: "Released back to nature — Freedom’s first flight",
    message: "Watching freedom take wing — your support makes this possible.",
    credit: "Photo: Jeremy Bishop / Unsplash",
  },
  {
    // 7: User uploaded — (keep uploaded image)
    url: "/images/dog%20and%20cat.jpg",
    alt: "Dogs running — uploaded",
    text: "Friends for life — Every rescue has a story",
    message: "Boundless joy waits behind a single door — will you open it?",
    credit: "Photo: contributor",
  },
  {
    // 8: User uploaded / adopt slide
    url: "/images/puppy-adopt.jpg",

    alt: "A close-up of a cat's face, ready for adoption.",
    text: "Find a new best friend",
    message: "Take home a little miracle — adoption changes lives forever.",
    credit: "Photo: Mikhail Vasilyev / Unsplash",
  },
];

export default function NGOCarousel({
  images = DEFAULT_IMAGES,
  interval = 10000,
  autoplay = true,
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [loaded, setLoaded] = useState(() => images.map(() => false));
  const timerRef = useRef(null);
  const touchStartRef = useRef(0);
  const containerRef = useRef(null);
  const length = images.length;

  // Detect reduced motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Preload images and set loaded state (handles images not visible)
  useEffect(() => {
    const nextLoaded = images.map(() => false);
    setLoaded(nextLoaded);
    images.forEach((img, i) => {
      const im = new Image();
      im.src = img.url;
      im.onload = () =>
        setLoaded((prev) => {
          const copy = [...prev];
          copy[i] = true;
          return copy;
        });
      im.onerror = () =>
        setLoaded((prev) => {
          const copy = [...prev];
          copy[i] = true; // still mark as loaded to show fallback
          return copy;
        });
    });
  }, [images]);

  // Auto play
  useEffect(() => {
    if (!autoplay || paused || reducedMotion) return;
    timerRef.current = setInterval(() => {
      setIndex((prev) => (prev + 1) % length);
    }, interval);

    return () => clearInterval(timerRef.current);
  }, [autoplay, paused, interval, length, reducedMotion]);

  // Pause on visibility change
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setPaused(true);
      else setPaused(false);
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") {
        setPaused(true);
        setIndex((i) => (i - 1 + length) % length);
      } else if (e.key === "ArrowRight") {
        setPaused(true);
        setIndex((i) => (i + 1) % length);
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [length]);

  const goTo = (i) => setIndex(((i % length) + length) % length);
  const next = () => setIndex((i) => (i + 1) % length);
  const prev = () => setIndex((i) => (i - 1 + length) % length);

  // Touch handlers for swipe
  const onTouchStart = (e) => (touchStartRef.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    const delta = e.changedTouches[0].clientX - touchStartRef.current;
    if (Math.abs(delta) < 40) return; // small move
    if (delta > 0) prev();
    else next();
  };

  // Compute track style explicitly to ensure transition-duration is applied reliably
  const trackStyle = {
    transform: `translateX(-${index * 100}%)`,
    transition: reducedMotion ? "none" : `transform ${interval}ms ease-in-out`,
  };

  // Debug info to help diagnose why transition might not be applied
  // Check browser console for this log and inspect the track element's `data-transition` attribute
  console.debug("NGOCarousel state:", {
    index,
    interval,
    paused,
    reducedMotion,
    autoplay,
    transition: trackStyle.transition,
  });

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Rescue highlights"
      className="w-full mx-auto relative overflow-hidden rounded-2xl shadow-2xl bg-gray-100"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Slides */}
      <div
        className={`flex`}
        style={trackStyle}
        data-transition={trackStyle.transition}
        data-debug={`paused:${paused};reducedMotion:${reducedMotion};interval:${interval};autoplay:${autoplay};index:${index}`}
        aria-live="polite"
      >
        {images.map((img, i) => (
          <div
            key={i}
            className={`min-w-full relative h-[40vh] md:h-[56vh] lg:h-[68vh] ${
              index === i ? "scale-100" : "scale-100"
            } transition-transform duration-700`}
            aria-hidden={index !== i}
          >
            {/* Placeholder / fallback */}
            <div
              className={`absolute inset-0 ${
                loaded[i] ? "hidden" : "flex"
              } items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300`}
            >
              <div className="animate-pulse rounded-lg w-3/4 md:w-1/2 h-32 md:h-48" />
            </div>

            <img
              src={img.url}
              alt={img.alt || img.text}
              className={`w-full h-full object-cover transition-opacity duration-700 ${
                loaded[i] ? "opacity-100" : "opacity-0"
              }`}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                if (img.fallback) e.currentTarget.src = img.fallback;
                else
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=1600&q=80&auto=format&fit=crop";
                setLoaded((prev) => {
                  const cp = [...prev];
                  cp[i] = true;
                  return cp;
                });
              }}
            />

            {/* Attractive overlay */}
            <div
              className={`absolute inset-0 bg-gradient-to-t from-black/30 via-black/10 to-transparent flex flex-col justify-end p-6 md:p-12 text-white pointer-events-none`}
            >
              <div
                className={`backdrop-blur-sm bg-black/25 rounded-lg p-4 md:p-6 w-full md:w-3/4 ${
                  index === i
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 -translate-y-4"
                } transition-all duration-500`}
              >
                <p className="text-sm text-emerald-200 font-semibold">
                  Join our mission
                </p>
                <h3 className="text-2xl md:text-4xl lg:text-5xl font-extrabold leading-tight mt-1">
                  {img.text}
                </h3>
                <p className="mt-2 text-sm md:text-base text-white/80 max-w-lg">
                  {img.message ||
                    "Your support helps us rescue, rehabilitate, and rehome more animals every day."}
                </p>
                <p className="mt-2 text-xs text-white/60">{img.credit}</p>

                <div className="mt-4 flex gap-3 pointer-events-auto">
                  <Link
                    to="/donate"
                    className="inline-flex items-center px-4 py-2 bg-emerald-500 hover:bg-emerald-600 transition rounded-full text-sm md:text-base font-semibold shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 transform hover:scale-[1.03]"
                  >
                    <span>Donate</span>
                    <span aria-hidden="true" className="ml-2">
                      ❤️
                    </span>
                  </Link>

                  <Link
                    to="/adopt"
                    className="inline-flex items-center px-4 py-2 bg-white/90 text-gray-900 hover:bg-white transition rounded-full text-sm md:text-base font-semibold shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2"
                  >
                    Adopt
                  </Link>

                  <Link
                    to="/rescues"
                    className="inline-flex items-center px-3 py-2 border border-white/20 text-white/95 hover:bg-white/5 rounded-full text-sm md:text-base font-semibold shadow"
                  >
                    See Stories
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <button
        aria-label="Previous slide"
        onClick={() => {
          setPaused(true);
          prev();
        }}
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 text-gray-900 rounded-full p-2 md:p-3 shadow hover:scale-105 transition"
      >
        <span className="sr-only">Previous</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 18l-6-6 6-6"
          />
        </svg>
      </button>

      <button
        aria-label="Next slide"
        onClick={() => {
          setPaused(true);
          next();
        }}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 text-gray-900 rounded-full p-2 md:p-3 shadow hover:scale-105 transition"
      >
        <span className="sr-only">Next</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 18l6-6-6-6"
          />
        </svg>
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
        {images.map((_, i) => (
          <button
            key={i}
            aria-label={`Go to slide ${i + 1}`}
            aria-pressed={index === i}
            onClick={() => {
              setPaused(true);
              goTo(i);
            }}
            className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-full transition-all ${
              index === i
                ? "bg-emerald-500 scale-110 shadow-lg"
                : "bg-white/70 hover:scale-110"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
