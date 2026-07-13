/*
  دوال العرض المشتركة: تبني بطاقات HTML من بيانات data.js
  وتُستدعى من كل صفحة حسب العناصر الموجودة فيها.
*/

function formatNumber(n) {
  return new Intl.NumberFormat("ar-SA").format(n);
}

function formatPrice(p) {
  const unit = p.priceUnit ? ` ${p.priceUnit}` : "";
  return `${formatNumber(p.price)} ريال${unit}`;
}

function statusLabel(status) {
  return status === "sale" ? "للبيع" : "للإيجار";
}

function propertyWhatsappLink(p) {
  const msg = `مرحباً، أرغب بالاستفسار عن العقار: ${p.title} (كود ${p.id})`;
  return `https://wa.me/${OFFICE_INFO.whatsapp}?text=${encodeURIComponent(msg)}`;
}

/* -------------------------- بطاقة عقار -------------------------- */
function propertyCardHTML(p) {
  return `
  <article class="property-card" data-reveal>
    <a class="property-media" href="property-details.html?id=${p.id}" aria-label="${p.title}">
      <img src="${p.cover}" alt="${p.title} - ${p.district} ${p.city}" loading="lazy" width="800" height="600">
      <div class="property-badges">
        <span class="badge ${p.status === "sale" ? "badge-sale" : "badge-rent"}">${statusLabel(p.status)}</span>
      </div>
      ${p.featured ? `<span class="badge-featured">${icon("star")} مميز</span>` : ""}
      <div class="property-price-tag">${formatPrice(p)}</div>
    </a>
    <div class="property-body">
      <h3><a href="property-details.html?id=${p.id}">${p.title}</a></h3>
      <div class="property-loc">${icon("location")}<span>${p.district}، ${p.city}</span></div>
      <div class="property-meta">
        <span>${icon("building")} ${p.type}</span>
        ${p.area ? `<span>${icon("area")} ${p.area} م²</span>` : ""}
        ${p.bedrooms ? `<span>${icon("bed")} ${p.bedrooms}</span>` : ""}
        ${p.bathrooms ? `<span>${icon("bath")} ${p.bathrooms}</span>` : ""}
      </div>
      <a class="btn btn-outline btn-block btn-sm" href="property-details.html?id=${p.id}">
        عرض التفاصيل ${icon("arrow")}
      </a>
    </div>
  </article>`;
}

function renderPropertiesInto(container, list) {
  if (!container) return;
  if (!list.length) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        ${icon("empty")}
        <h3>لا توجد عقارات مطابقة</h3>
        <p>جرّب تعديل عوامل التصفية أو تواصل معنا مباشرة وسنساعدك في إيجاد العقار المناسب.</p>
      </div>`;
    return;
  }
  container.innerHTML = list.map(propertyCardHTML).join("");
  initReveal();
}

/* -------------------------- بطاقة خدمة -------------------------- */
function serviceCardHTML(s) {
  return `
  <article class="service-card" data-reveal>
    <div class="service-icon">${icon(s.icon)}</div>
    <h3>${s.title}</h3>
    <p>${s.desc}</p>
    <a class="service-link" href="contact.html?service=${encodeURIComponent(s.title)}">
      تواصل بخصوص هذه الخدمة ${icon("arrow")}
    </a>
  </article>`;
}

function renderServicesInto(container, limit) {
  if (!container) return;
  const list = limit ? SERVICES.slice(0, limit) : SERVICES;
  container.innerHTML = list.map(serviceCardHTML).join("");
  initReveal();
}

/* -------------------------- آراء العملاء -------------------------- */
function testimonialCardHTML(t) {
  const stars = Array.from({ length: t.rating }).map(() => icon("star")).join("");
  return `
  <article class="testimonial-card">
    <div class="testimonial-stars">${stars}</div>
    <p class="testimonial-text">${icon("quote")} ${t.text}</p>
    <div class="testimonial-person">
      <div class="testimonial-avatar-letter" aria-hidden="true">${t.name.charAt(0)}</div>
      <div>
        <strong>${t.name}</strong>
        <span>${t.role}</span>
      </div>
    </div>
  </article>`;
}

function renderTestimonialsInto(container) {
  if (!container) return;
  container.innerHTML = TESTIMONIALS.map(testimonialCardHTML).join("");
}

/* -------------------------- الأسئلة الشائعة -------------------------- */
function faqItemHTML(f, idx) {
  return `
  <div class="faq-item" data-reveal>
    <button class="faq-question" aria-expanded="false" aria-controls="faq-a-${idx}">
      <span>${f.q}</span>
      <span class="icon">${icon("plus")}</span>
    </button>
    <div class="faq-answer" id="faq-a-${idx}">
      <p>${f.a}</p>
    </div>
  </div>`;
}

function renderFaqInto(container) {
  if (!container) return;
  container.innerHTML = FAQS.map(faqItemHTML).join("");
  initReveal();
  container.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const isOpen = item.classList.contains("is-open");
      container.querySelectorAll(".faq-item").forEach((i) => {
        i.classList.remove("is-open");
        i.querySelector(".faq-question").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });
}

/* -------------------------- الإحصائيات (عداد متحرك) -------------------------- */
function statItemHTML(s) {
  return `
  <div class="stat-item">
    <div class="stat-number" data-count="${s.number}"><span class="value">0</span><span class="suffix">${s.suffix}</span></div>
    <div class="stat-label">${s.label}</div>
  </div>`;
}

function renderStatsInto(container) {
  if (!container) return;
  container.innerHTML = STATS.map(statItemHTML).join("");
  const items = container.querySelectorAll(".stat-number");
  const animate = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const valueEl = el.querySelector(".value");
    const duration = 1600;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      valueEl.textContent = formatNumber(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
      else valueEl.textContent = formatNumber(target);
    }
    requestAnimationFrame(step);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  items.forEach((el) => observer.observe(el));
}

/* -------------------------- تفعيل أنيميشن الظهور عند التمرير -------------------------- */
function initReveal() {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("in-view"));
    return;
  }
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll("[data-reveal]:not(.in-view)").forEach((el) => revealObserver.observe(el));
}
