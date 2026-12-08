// ---------- Mobile navigation ----------
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");
if (menuButton && navigation) {
  const setMenu = (open) => {
    navigation.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  };
  menuButton.addEventListener("click", () => setMenu(!navigation.classList.contains("open")));
  navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
}

// ---------- Footer year ----------
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// ---------- Scroll progress bar + back-to-top button ----------
const progress = document.getElementById("scrollProgress");
const toTop = document.createElement("button");
toTop.className = "to-top";
toTop.setAttribute("aria-label", "Back to top");
toTop.textContent = "↑";
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
document.body.appendChild(toTop);

window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progress && max > 0) progress.style.width = (window.scrollY / max) * 100 + "%";
  toTop.classList.toggle("show", window.scrollY > 600);
}, { passive: true });

// ---------- Reveal on scroll ----------
const revealItems = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); obs.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((el) => revealObserver.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("visible"));
}

// ---------- Count-up numbers ----------
const counters = document.querySelectorAll("[data-count]");
const runCounter = (el) => {
  const target = Number(el.dataset.count);
  const duration = 1400;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
if ("IntersectionObserver" in window) {
  const countObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { runCounter(entry.target); obs.unobserve(entry.target); } });
  }, { threshold: 0.6 });
  counters.forEach((el) => countObserver.observe(el));
} else {
  counters.forEach((el) => (el.textContent = el.dataset.count));
}

// ---------- Highlight current section in the navigation ----------
const navLinks = document.querySelectorAll(".main-nav a:not(.nav-cta)");
const sections = [...navLinks].map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
if ("IntersectionObserver" in window && sections.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle("nav-active", a.getAttribute("href") === "#" + entry.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => navObserver.observe(s));
}

// ---------- Product / service buttons pre-select the enquiry form ----------
const interestSelect = document.getElementById("interest");
document.querySelectorAll("[data-interest]").forEach((link) => {
  link.addEventListener("click", () => { if (interestSelect) interestSelect.value = link.dataset.interest; });
});

// ---------- Enquiry form: validate, then open the visitor's email app ----------
const form = document.getElementById("enquiryForm");
const statusBox = document.getElementById("formStatus");
if (form) {
  const rules = {
    name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
    phone: (v) => (/^[+\d][\d\s-]{7,15}$/.test(v.trim()) ? "" : "Please enter a valid phone number."),
    interest: (v) => (v ? "" : "Please choose an option."),
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;
    Object.keys(rules).forEach((key) => {
      const input = form.elements[key];
      const message = rules[key](input.value);
      const field = input.closest(".field");
      field.classList.toggle("invalid", Boolean(message));
      field.querySelector(".error").textContent = message;
      if (message) valid = false;
    });
    if (!valid) { statusBox.textContent = ""; return; }

    const { name, phone, interest, message } = form.elements;
    const subject = encodeURIComponent("Website enquiry: " + interest.value);
    const body = encodeURIComponent(
      "Hello TAI,\n\nName: " + name.value.trim() +
      "\nPhone: " + phone.value.trim() +
      "\nInterested in: " + interest.value +
      "\n\n" + (message.value.trim() || "Please share more details.") + "\n"
    );
    statusBox.textContent = "Thank you! Your email app is opening. If nothing happens, please call +91 82474 25460.";
    window.location.href = "mailto:tai.tanuja9@gmail.com?subject=" + subject + "&body=" + body;
    form.reset();
  });
}
