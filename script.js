const topbar = document.getElementById("topbar");
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
const revealItems = document.querySelectorAll(".reveal");
const counters = document.querySelectorAll("[data-counter]");
const chips = document.querySelectorAll(".chip");
const portfolioItems = document.querySelectorAll(".portfolio-item");
const faqItems = document.querySelectorAll(".faq-item");
const form = document.getElementById("contactForm");
const formFeedback = document.getElementById("formFeedback");
const messagePreview = document.getElementById("messagePreview");
const messageOutput = document.getElementById("messageOutput");
const copyMessage = document.getElementById("copyMessage");
const spotlightCard = document.getElementById("spotlightCard");
const testimonials = document.querySelectorAll(".testimonial-card");
const nextTestimonial = document.getElementById("nextTestimonial");
const prevTestimonial = document.getElementById("prevTestimonial");

let testimonialIndex = 0;
let testimonialTimer;

function updateTopbar() {
  topbar.classList.toggle("is-compact", window.scrollY > 20);
}

function toggleMenu() {
  const isOpen = nav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
}

function closeMenu() {
  nav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}

function revealOnScroll(entries, observer) {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) {
      return;
    }

    entry.target.classList.add("is-visible");
    observer.unobserve(entry.target);
  });
}

function animateCounter(element) {
  const target = Number(element.dataset.counter || 0);
  const duration = 1400;
  const startTime = performance.now();

  function frame(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const value = Math.floor(progress * target);
    element.textContent = value;

    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      element.textContent = target;
    }
  }

  requestAnimationFrame(frame);
}

function showFilteredItems(category) {
  portfolioItems.forEach((item) => {
    const matches = category === "all" || item.dataset.category === category;
    item.classList.toggle("is-visible", matches);
  });
}

function setTestimonial(index) {
  testimonials.forEach((card, cardIndex) => {
    card.classList.toggle("active", cardIndex === index);
  });
}

function cycleTestimonials(direction = 1) {
  testimonialIndex = (testimonialIndex + direction + testimonials.length) % testimonials.length;
  setTestimonial(testimonialIndex);
}

function restartTestimonialTimer() {
  window.clearInterval(testimonialTimer);
  testimonialTimer = window.setInterval(() => cycleTestimonials(1), 5000);
}

menuToggle.addEventListener("click", toggleMenu);
nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
window.addEventListener("scroll", updateTopbar);
updateTopbar();

const revealObserver = new IntersectionObserver(revealOnScroll, {
  threshold: 0.16
});

revealItems.forEach((item) => revealObserver.observe(item));

const counterObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) {
      return;
    }

    animateCounter(entry.target);
    observer.unobserve(entry.target);
  });
}, { threshold: 0.8 });

counters.forEach((counter) => counterObserver.observe(counter));

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((button) => button.classList.remove("active"));
    chip.classList.add("active");
    showFilteredItems(chip.dataset.filter || "all");
  });
});

faqItems.forEach((item) => {
  const button = item.querySelector(".faq-question");
  button.addEventListener("click", () => {
    const isOpen = item.classList.contains("is-open");
    faqItems.forEach((entry) => entry.classList.remove("is-open"));
    item.classList.toggle("is-open", !isOpen);
  });
});

if (spotlightCard) {
  window.addEventListener("mousemove", (event) => {
    const xOffset = (event.clientX / window.innerWidth - 0.5) * 12;
    const yOffset = (event.clientY / window.innerHeight - 0.5) * 12;
    spotlightCard.style.transform = `rotate(-5deg) translate(${xOffset}px, ${yOffset}px)`;
  });
}

setTestimonial(testimonialIndex);
restartTestimonialTimer();

nextTestimonial.addEventListener("click", () => {
  cycleTestimonials(1);
  restartTestimonialTimer();
});

prevTestimonial.addEventListener("click", () => {
  cycleTestimonials(-1);
  restartTestimonialTimer();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const nome = formData.get("nome");
  const evento = formData.get("evento");
  const data = formData.get("data");
  const local = formData.get("local");
  const mensagem = formData.get("mensagem");

  const text = [
    "Olá, WS IMAGENS.",
    `Meu nome é ${nome}.`,
    `Gostaria de solicitar um orçamento para ${evento}.`,
    `Data prevista: ${data}.`,
    `Local: ${local}.`,
    `Detalhes: ${mensagem}`
  ].join(" ");

  const encoded = encodeURIComponent(text);
  messagePreview.hidden = false;
  messageOutput.textContent = text;
  formFeedback.textContent = "Mensagem preparada. Você pode usar este texto no WhatsApp ou no atendimento da empresa.";
  window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener");
});

copyMessage.addEventListener("click", async () => {
  const text = messageOutput.textContent?.trim();
  if (!text) {
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    formFeedback.textContent = "Mensagem copiada com sucesso.";
  } catch (error) {
    formFeedback.textContent = "Não foi possível copiar automaticamente, mas a mensagem continua visível para você usar.";
  }
});
