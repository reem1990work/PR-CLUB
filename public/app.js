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
let index = 0;
all(".slides button").forEach(
  (b, i) =>
    (b.onclick = () => {
      index = (index + (i ? 1 : 2)) % 3;
      const photo = $(".hero img");
      photo.onload = () => {
        if (motion.matches)
          photo.animate(
            [
              { opacity: 0.35, scale: 1.035 },
              { opacity: 1, scale: 1 },
            ],
            { duration: 670, easing: "cubic-bezier(.19,1,.22,1)" },
          );
      };
      photo.src = new URL(["hero.webp", "4.webp", "1.webp"][index], siteRoot);
      $(".hero").classList.toggle("alternate", index !== 0);
      $("output").textContent = "0" + (index + 1);
      $(".track div").style.transform = "translateX(" + index * 100 + "%)";
    }),
);
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
all("details[name=services]").forEach(
  (d, i) =>
    (d.ontoggle = () => {
      if (d.open)
        $(".dark img").src = siteRoot.href + [1, 3, 4, 2, 3][i] + ".webp";
    }),
);
const filters = all("select");
if (filters.length) {
  const profiles = all(".cards article").map((card) => [
    card,
    JSON.parse(decodeURIComponent(card.dataset.values)),
  ]);
  function updateResults() {
    let count = 0;
    for (const [card, values] of profiles) {
      card.hidden = filters.some((el, i) => el.value && values[i] !== el.value);
      if (!card.hidden) count++;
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
