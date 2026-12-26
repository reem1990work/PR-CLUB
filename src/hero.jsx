import { createRoot } from "react-dom/client";
import AccordionGallery from "./AccordionGallery.jsx";
const root = document.querySelector("#featured");
const rtl = document.documentElement.dir === "rtl";
const items = Array.from(root.querySelectorAll("a"), (a) => ({
  link: a.href,
  image: a.firstElementChild.src,
  label: a.firstElementChild.alt,
  service: a.dataset.service,
}));
createRoot(root).render(
  <AccordionGallery
    items={items}
    rtl={rtl}
    defaultIndex={2}
    expandRatio={0.52}
    trigger="hover"
    accentColor="#ffffff"
    overlayColor="#0b0b0c"
    textColor="#ffffff"
    grayscale
    showLabels
    duration={0.6}
    ease="power3.out"
    parallax={0.5}
    tilt={8}
    stagger={0.06}
    height={460}
    gap={10}
    radius={16}
    orientation="horizontal"
  >
    {(active, select) => (
      <div className="caption">
        <div className="slides">
          <output aria-live="polite">0{active + 1}</output>
          <span> / 0{items.length}</span>
          <button
            onClick={() => select(active - 1)}
            aria-label={rtl ? "الصورة السابقة" : "Previous image"}
          >
            ←
          </button>
          <button
            onClick={() => select(active + 1)}
            aria-label={rtl ? "الصورة التالية" : "Next image"}
          >
            →
          </button>
        </div>
      </div>
    )}
  </AccordionGallery>,
);
