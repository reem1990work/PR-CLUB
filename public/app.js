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
document.onkeydown = (e) => {
  if (e.key === "Escape" && $(".open")) {
    menu.click();
    menu.focus();
  }
};
let index = 0;
all(".slides button").forEach(
  (b, i) =>
    (b.onclick = () => {
      index = (index + (i ? 1 : 2)) % 3;
      const photo = $(".hero img");
      photo.onload = () => {
        if (motion.matches)
          photo.animate(
            [{ opacity: 0.35, scale: 1.035 }, { opacity: 1, scale: 1 }],
            { duration: 670, easing: "cubic-bezier(.19,1,.22,1)" },
          );
      };
      photo.src = new URL(
        ["hero.webp", "4.webp", "1.webp"][index],
        siteRoot,
      );
      $(".hero").classList.toggle("alternate", index !== 0);
      $("output").textContent = "0" + (index + 1);
      $(".track div").style.transform = "translateX(" + index * 100 + "%)";
    }),
);
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
let scrollEngine, observer;
function configureMotion() {
  scrollEngine?.destroy();
  observer?.disconnect();
  if (!motion.matches) {
    all(".revealing").forEach(el => el.classList.remove("revealing"));
    return;
  }
  if (window.Lenis) {
    scrollEngine = new Lenis({
      autoRaf: true,
      lerp: 0.115,
      anchors: true,
      prevent: node => node.matches?.("textarea,select"),
    });
  }
  observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      target.classList.add("revealing");
      target.addEventListener("animationend", () => target.classList.remove("revealing"), { once: true });
    }
  });
  all(".split img, .gallery img, .folio img, #overview strong").forEach(el => observer.observe(el));
}
configureMotion();
motion.addEventListener("change", configureMotion);
all("details[name=services]").forEach(
  (d, i) =>
    (d.ontoggle = () => {
      if (d.open)
        $(".dark img").src = siteRoot.href + [1, 3, 4, 2, 3][i] + ".webp";
    }),
);
all("select").forEach(
  (s) =>
    (s.onchange = () => {
      all(".cards article").forEach(
        (card) =>
          (card.hidden = all("select").some(
            (el) => el.value && !card.textContent.includes(el.value),
          )),
      );
      $("#empty").hidden = !!$(".cards article:not([hidden])");
    }),
);
const form = $("form");
if (form && !form.hasAttribute("inert")) {
  if (form.elements.services && location.search.includes("talent=1"))
    form.elements.services.value = t(
      "Curated talent list",
      "قائمة مواهب مختارة",
    );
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
        field.oninput = () => field.removeAttribute("aria-invalid");
        status.textContent =
          t("Please check ", "يرجى مراجعة ") +
          field.parentNode.firstChild.textContent;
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
