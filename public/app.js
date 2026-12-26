const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  ar = document.documentElement.lang === "ar",
  t = (en, arabic) => (ar ? arabic : en);
const siteRoot = new URL(".", document.currentScript.src);
document.cookie =
  "lang=" +
  document.documentElement.lang +
  "; Path=" +
  siteRoot.pathname +
  "; Max-Age=31536000; SameSite=Lax";
const menu = $("button.mobile");
menu.onclick = () => {
  const open = $("header").classList.toggle("open");
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "×" : "☰";
  if (open) $("nav a").focus();
};
function dismissMenu(event) {
  if (
    menu.getAttribute("aria-expanded") === "true" &&
    !event.target.closest("header")
  )
    menu.click();
}
document.addEventListener("focusin", dismissMenu);
document.addEventListener("click", dismissMenu);
matchMedia("(max-width: 1100px)").addEventListener("change", () => {
  if ($("header.open")) menu.click();
});
document.onkeydown = (e) => {
  if (e.key === "Escape" && $(".open")) {
    menu.click();
    menu.focus();
  }
};
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
let smooth;
function configureScroll() {
  smooth?.destroy();
  smooth =
    motion.matches && window.Lenis
      ? new Lenis({
          autoRaf: true,
          lerp: 0.14,
          anchors: true,
          stopInertiaOnNavigate: true,
          prevent: (node) =>
            node.matches?.("textarea,select,[data-lenis-prevent]"),
        })
      : null;
}
configureScroll();
motion.addEventListener("change", configureScroll);

const frames = all(".frame");
if (frames.length) {
  const reel = $(".reel"),
    caption = $(".caption a");
  let active = 0,
    start;
  function selectFrame(i) {
    const next = (i + frames.length) % frames.length;
    if (next === active) return;
    const direction = (i > active ? 1 : -1) * (ar ? -1 : 1);
    active = next;
    frames.forEach((frame, j) =>
      frame.setAttribute("aria-pressed", j === active),
    );
    caption.hash = "service-" + frames[active].dataset.service;
    caption.firstElementChild.textContent =
      frames[active].getAttribute("aria-label");
    $(".slides output").textContent = String(active + 1).padStart(2, "0");
    if (motion.matches)
      caption.animate(
        [
          { opacity: 0, transform: "translateX(" + direction * 18 + "px)" },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 420, easing: "cubic-bezier(.19,1,.22,1)" },
      );
  }
  frames.forEach((frame, i) => {
    frame.onclick = () => selectFrame(i);
    frame.onkeydown = (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      selectFrame(i + (e.key === "ArrowRight" ? 1 : -1) * (ar ? -1 : 1));
      frames[active].focus({ preventScroll: true });
    };
  });
  all(".slides button").forEach(
    (button, i) => (button.onclick = () => selectFrame(active + (i ? 1 : -1))),
  );
  reel.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  reel.addEventListener(
    "touchend",
    (e) => {
      if (!start) return;
      const dx = start.clientX - e.changedTouches[0].clientX,
        dy = start.clientY - e.changedTouches[0].clientY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4)
        selectFrame(active + Math.sign(dx) * (ar ? -1 : 1));
      start = null;
    },
    { passive: true },
  );
}

// Reveal the sequence once, when the reader reaches the section.
const chapters = all(
  ".method ol, .gallery article, .directory article, .split, .geography, .closing",
);
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (motion.matches) target.classList.add("arrived");
      }
    },
    { threshold: 0.12 },
  );
  chapters.forEach((el) => observer.observe(el));
}
function showService(serviceImage, i) {
  const source = new URL([1, 3, 4, 2, 3][i] + ".webp", siteRoot).href;
  if (serviceImage.src === source) return;
  serviceImage.onload = () => {
    if (motion.matches)
      serviceImage.animate(
        [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }],
        { duration: 580, easing: "cubic-bezier(.19,1,.22,1)" },
      );
  };
  serviceImage.src = source;
}
all("details[name=services]").forEach((detail, i) => {
  detail.ontoggle = () => {
    if (detail.open) showService($(".dark img"), i);
  };
});
const filters = all("select");
if (filters.length) {
  const profiles = all(".cards article").map((card) => [
    card,
    JSON.parse(decodeURIComponent(card.dataset.values)),
  ]);
  function updateResults() {
    const before = motion.matches
      ? profiles.map(([card]) =>
          card.hidden ? null : card.getBoundingClientRect(),
        )
      : null;
    let count = 0;
    for (const [card, values] of profiles) {
      card.hidden = filters.some((el, i) => el.value && values[i] !== el.value);
      if (!card.hidden) count++;
    }
    if (before) {
      // Keep matching profiles visually traceable when the grid closes up.
      const after = profiles.map(([card]) =>
        card.hidden ? null : card.getBoundingClientRect(),
      );
      profiles.forEach(([card], i) => {
        if (!after[i]) return;
        const start = before[i]
          ? {
              translate:
                before[i].x -
                after[i].x +
                "px " +
                (before[i].y - after[i].y) +
                "px",
            }
          : { opacity: 0 };
        if (!before[i] || start.translate !== "0px 0px")
          card.animate([start, { translate: "0 0", opacity: 1 }], {
            duration: 360,
            easing: "cubic-bezier(.19,1,.22,1)",
          });
      });
    }
    const selected = filters.map((el) => el.value).filter(Boolean);
    $("#empty").hidden = count > 0;
    $("#count").textContent = [
      t("Profiles", "الملفات") + " (" + count + ")",
      ...selected,
    ].join(" · ");
    $("#reset").disabled = !selected.length;
  }
  filters.forEach((el) => (el.onchange = updateResults));
  $("#reset").onclick = () => {
    filters.forEach((el) => (el.value = ""));
    updateResults();
    filters[0].focus();
  };
  window.addEventListener("pageshow", updateResults);
  updateResults();
}
const form = $("form");
const options = $(".brands [data-options]");
if (options) {
  const query = new URLSearchParams(location.search),
    service = query.get("service");
  const topic =
    query.get("talent") === "1"
      ? t("Curated talent list", "قائمة مواهب مختارة")
      : service && /^[0-3]$/.test(service)
        ? JSON.parse(decodeURIComponent(options.dataset.options))[service]
        : null;
  if (topic && form) form.elements.services.value = topic;
  if (topic && !form) {
    const email = $(".offline a");
    const url = new URL(email.href);
    url.searchParams.set("subject", topic);
    email.href = url.href.replaceAll("+", "%20");
    $("aside a[href^='mailto:']").href = email.href;
  }
}
if (form) {
  const status = $("[role=status]"),
    submit = $("form button");
  form.onsubmit = async (e) => {
    e.preventDefault();
    for (const field of all("input,textarea")) {
      const v = field.value.trim(),
        file = field.files?.[0];
      if (
        !field.validity.valid ||
        (field.required && !v) ||
        (field.type === "tel" &&
          (!/^\+?[0-9 ()-]+$/.test(v) ||
            !/^\d{7,15}$/.test(v.replace(/\D/g, "")))) ||
        (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) ||
        (file && (file.size > 5000000 || file.type !== "application/pdf"))
      ) {
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", "feedback");
        field.oninput = () => {
          field.removeAttribute("aria-invalid");
          field.removeAttribute("aria-describedby");
          status.textContent = "";
        };
        status.textContent =
          t("Please check ", "يرجى مراجعة ") +
          field.parentNode.firstChild.textContent +
          (field.type === "tel"
            ? t(" (7–15 digits)", " (٧–١٥ رقماً)")
            : field.type === "url"
              ? t(" (include https://)", " (أضف https://)")
              : "");
        field.focus();
        return;
      }
    }
    submit.disabled = true;
    status.textContent = t("Sending…", "جارٍ الإرسال…");
    try {
      const r = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
      });
      if (r.status !== 201) throw Error();
      form.reset();
      status.textContent = t(
        "Thank you. Your request has been received.",
        "شكراً لك. استلمنا طلبك.",
      );
    } catch {
      status.textContent = t(
        "Unable to save your request. Check your details and any PDF, then try again.",
        "تعذر حفظ طلبك. راجع البيانات وملف PDF إن وجد ثم حاول مجدداً.",
      );
    } finally {
      submit.disabled = false;
    }
  };
}
const regions = all(".regions details");
all("[data-region]").forEach((path, i) => {
  path.onclick = () => (regions[i].open = true);
  regions[i].ontoggle = () =>
    path.classList.toggle("selected", regions[i].open);
  path.classList.toggle("selected", regions[i].open);
});
all(".langs a").forEach((a) => (a.search = location.search));

const services = all(".service-copy article");
if (services.length) {
  const links = all(".service-index a");
  let active = -1,
    queued = false;
  function syncIndex() {
    queued = false;
    const last = services.at(-1).getBoundingClientRect();
    const i =
      last.bottom <= innerHeight
        ? services.length - 1
        : Math.max(
            0,
            services.findLastIndex(
              (el) => el.getBoundingClientRect().top <= innerHeight * 0.38,
            ),
          );
    if (active === i) return;
    links[active]?.removeAttribute("aria-current");
    active = i;
    links[i].setAttribute("aria-current", "location");
    if (matchMedia("(min-width:901px)").matches)
      showService($(".service-index img"), i);
  }
  function schedule() {
    if (!queued) requestAnimationFrame(syncIndex);
    queued = true;
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", () => {
    active = -1;
    links.forEach((a) => a.removeAttribute("aria-current"));
    schedule();
  });
  syncIndex();
}
