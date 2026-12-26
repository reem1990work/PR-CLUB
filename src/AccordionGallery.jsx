// React Bits AccordionGallery, adapted for localized controls and touch.

"use client";

import {
  useLayoutEffect,
  useRef,
  useEffect,
  useState,
  useCallback,
} from "react";
import { gsap } from "gsap";

import "./AccordionGallery.css";

const AccordionGallery = ({
  items,
  rtl,
  children,
  defaultIndex = 2,
  accentColor = "#ffffff",
  overlayColor = "#0b0b0c",
  textColor = "#ffffff",
  height = 460,
  gap = 10,
  radius = 16,
  expandRatio = 0.52,
  orientation = "horizontal",
  duration = 0.6,
  ease = "power3.out",
  parallax = 0.5,
  tilt = 8,
  stagger = 0.06,
  trigger = "hover",
  showLabels = true,
  grayscale = true,
  className = "",
}) => {
  const rootRef = useRef(null);
  const panelRefs = useRef([]);
  const mediaRefs = useRef([]);
  const barRefs = useRef([]);
  const textRefs = useRef([]);
  const tlRef = useRef(null);
  const firstRunRef = useRef(true);
  const mediaSizeRef = useRef(320);

  const vertical = orientation === "vertical";
  const count = items.length;
  const [active, setActive] = useState(
    Math.min(Math.max(defaultIndex, 0), count - 1),
  );

  const reduced =
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  const [prefersReduced, setReduced] = useState(reduced);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const applyLayout = useCallback(
    (animate) => {
      const panels = panelRefs.current;
      if (!panels.length) return;

      const r = Math.min(Math.max(expandRatio, 0.2), 0.9);
      const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
      const mediaSize = mediaSizeRef.current;

      tlRef.current?.kill();
      const dur = animate && !prefersReduced ? duration : 0;
      const tl = gsap.timeline();

      panels.forEach((panel, i) => {
        if (!panel) return;
        const isActive = i === active;
        const media = mediaRefs.current[i];
        const bar = barRefs.current[i];
        const text = textRefs.current[i];

        const rot = (rtl ? -1 : 1) * (isActive ? 0 : i < active ? tilt : -tilt);
        const rotProp = vertical ? { rotateX: -rot } : { rotateY: rot };

        tl.to(
          panel,
          {
            "--ag-dim": isActive ? 0 : 0.35,
            flexGrow: isActive ? grow : 1,
            ...rotProp,
            duration: dur,
            ease,
          },
          0,
        );

        if (media) {
          const drift = Math.max(-1.5, Math.min(1.5, active - i));
          const shift = (rtl ? -1 : 1) * drift * parallax * mediaSize * 0.06;
          const gray = grayscale ? (isActive ? 0 : 1) : 0;
          tl.to(
            media,
            {
              xPercent: -50,
              yPercent: -50,
              x: vertical ? 0 : isActive ? 0 : shift,
              y: vertical ? (isActive ? 0 : shift) : 0,
              "--ag-gray": gray,

              duration: dur,
              ease,
            },
            0,
          );
        }

        if (showLabels && bar && text) {
          if (isActive) {
            tl.to(
              [bar, text],
              {
                opacity: 1,
                x: 0,
                duration: dur,
                ease,
                stagger: dur ? stagger : 0,
              },
              0,
            );
          } else {
            tl.to(
              [bar, text],
              { opacity: 0, x: -14, duration: dur * 0.6, ease },
              0,
            );
          }
        }
      });

      tlRef.current = tl;
    },
    [
      active,
      count,
      expandRatio,
      duration,
      ease,
      vertical,
      tilt,
      parallax,
      grayscale,
      showLabels,
      stagger,
      prefersReduced,
    ],
  );

  const layoutRef = useRef(applyLayout);
  useLayoutEffect(() => {
    layoutRef.current = applyLayout;
    if (!firstRunRef.current) applyLayout(true);
  }, [applyLayout]);
  useLayoutEffect(() => {
    const el = rootRef.current;
    let previous = 0;
    const measure = () => {
      const total = vertical ? el.clientHeight : el.clientWidth;
      if (total === previous) return;
      previous = total;
      const spacing = parseFloat(getComputedStyle(el).gap);
      const usable = total - spacing * (count - 1);
      const size = Math.max(140, usable * expandRatio * 1.22);
      mediaSizeRef.current = size;
      el.style.setProperty("--ag-media-size", size + "px");
      layoutRef.current(false);
      firstRunRef.current = false;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [count, expandRatio, vertical, gap]);
  useEffect(
    () => () => {
      tlRef.current?.kill();
    },
    [],
  );

  const tap = useRef(null);
  const swipe = useRef(null);
  const select = (i) => setActive((i + count) % count);
  const handleKeyDown = (i, e) => {
    const delta = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    }[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + count) % count;
    select(next);
    panelRefs.current[next].focus({ preventScroll: true });
  };
  return (
    <>
      <div
        onTouchStart={(e) => {
          swipe.current = e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchEnd={(e) => {
          const start = swipe.current;
          if (!start) return;
          const dx = start.clientX - e.changedTouches[0].clientX;
          if (
            Math.abs(dx) > 42 &&
            Math.abs(dx) >
              Math.abs(start.clientY - e.changedTouches[0].clientY) * 1.4
          )
            select(active + Math.sign(dx) * (rtl ? -1 : 1));
        }}
        ref={rootRef}
        className={`accordion-gallery${vertical ? " accordion-gallery--vertical" : ""}${className ? ` ${className}` : ""}`}
        style={{
          "--ag-accent": accentColor,
          "--ag-overlay": overlayColor,
          "--ag-text": textColor,
          "--ag-gap": `${gap}px`,
          "--ag-radius": `${radius}px`,
          height: vertical ? `${Math.round(height * 1.6)}px` : `${height}px`,
        }}
        role="group"
        aria-label={rtl ? "خدمات مختارة" : "Featured services"}
      >
        {items.map((item, i) => {
          const isActive = i === active;
          const Tag = item.link ? "a" : "div";
          return (
            <Tag
              key={i}
              ref={(el) => (panelRefs.current[i] = el)}
              className={`ag-panel${isActive ? " ag-panel--active" : ""}`}

              href={item.link || undefined}
              onPointerDown={(e) => {
                tap.current = e.pointerType !== "mouse" && !isActive ? i : null;
              }}
              onClick={(e) => {
                if (!isActive || (e.detail && tap.current === i)) {
                  e.preventDefault();
                  select(i);
                }
                tap.current = null;
              }}
              onPointerEnter={(e) => {
                if (trigger === "hover" && e.pointerType === "mouse") select(i);
              }}
              onFocus={() => setActive(i)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              data-service={item.service}
              tabIndex={0}
              aria-current={isActive ? "true" : undefined}
              aria-label={item.label}
            >
              <span className="ag-panel__frame">
                <span
                  className="ag-panel__media"
                  ref={(el) => (mediaRefs.current[i] = el)}
                >
                  <img
                    src={item.image}
                    alt={item.alt || item.label || ""}
                    draggable="false"
                  />
                </span>
                <span className="ag-panel__overlay" aria-hidden="true" />
              </span>
              {showLabels && (
                <span className="ag-panel__label" aria-hidden="true">
                  <span
                    className="ag-panel__bar"
                    ref={(el) => (barRefs.current[i] = el)}
                  />
                  <span
                    className="ag-panel__text"
                    ref={(el) => (textRefs.current[i] = el)}
                  >
                    {item.label}
                  </span>
                </span>
              )}
            </Tag>
          );
        })}
      </div>
      {children(active, select)}
    </>
  );
};

export default AccordionGallery;
