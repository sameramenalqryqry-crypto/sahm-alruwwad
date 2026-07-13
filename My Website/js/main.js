/*
  main.js — السلوك العام المشترك بين كل صفحات الموقع:
  القائمة، الهيدر، زر العودة للأعلى، نموذج التواصل وحمايته من الرسائل العشوائية.
*/
document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------- سنة الحقوق في الفوتر ------------------------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ------------------------------ هيدر عند التمرير ------------------------------ */
  const header = document.querySelector(".site-header");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ------------------------------ قائمة الجوال ------------------------------ */
  const navToggle = document.querySelector(".nav-toggle");
  const mainNav = document.querySelector(".main-nav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("mobile-open");
      navToggle.classList.toggle("is-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    mainNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mainNav.classList.remove("mobile-open");
        navToggle.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------ زر العودة للأعلى ------------------------------ */
  const backTop = document.querySelector(".back-top");
  if (backTop) {
    window.addEventListener(
      "scroll",
      () => backTop.classList.toggle("is-visible", window.scrollY > 500),
      { passive: true }
    );
    backTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------ تعبئة تلقائية لخانة الخدمة من الرابط ------------------------------ */
  const serviceField = document.querySelector("#service");
  if (serviceField) {
    const params = new URLSearchParams(window.location.search);
    const service = params.get("service");
    if (service) serviceField.value = service;
  }

  /* ------------------------------ نموذج التواصل ------------------------------ */
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    // وقت تحميل النموذج، يُستخدم لكشف الإرسال الآلي الفوري (بوتات)
    contactForm.dataset.loadedAt = Date.now().toString();

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const msgBox = contactForm.querySelector(".form-msg");
      const showMsg = (type, text) => {
        msgBox.textContent = text;
        msgBox.className = `form-msg show ${type}`;
      };

      // 1) حقل مصيدة السبام (Honeypot): يجب أن يبقى فارغاً
      const honeypot = contactForm.querySelector('input[name="website"]');
      if (honeypot && honeypot.value.trim() !== "") {
        showMsg("error", "تعذّر إرسال الطلب. يرجى المحاولة لاحقاً.");
        return;
      }

      // 2) الحد الأدنى للزمن بين تحميل النموذج وإرساله (لمنع الإرسال الآلي الفوري)
      const elapsed = Date.now() - Number(contactForm.dataset.loadedAt || 0);
      if (elapsed < 2500) {
        showMsg("error", "يرجى مراجعة البيانات وإعادة الإرسال.");
        return;
      }

      const name = contactForm.querySelector("#name").value.trim();
      const phone = contactForm.querySelector("#phone").value.trim();
      const email = contactForm.querySelector("#email")?.value.trim() || "";
      const service = contactForm.querySelector("#service")?.value.trim() || "";
      const message = contactForm.querySelector("#message").value.trim();

      // 3) تحقق أساسي من صحة المدخلات
      const phonePattern = /^(05|9665|\+9665)\d{7,8}$/;
      if (name.length < 3) {
        showMsg("error", "يرجى إدخال الاسم الكامل.");
        return;
      }
      if (!phonePattern.test(phone.replace(/\s/g, ""))) {
        showMsg("error", "يرجى إدخال رقم جوال سعودي صحيح.");
        return;
      }
      if (message.length < 5) {
        showMsg("error", "يرجى كتابة تفاصيل استفسارك.");
        return;
      }

      const lines = [
        "طلب تواصل جديد من الموقع الإلكتروني:",
        `الاسم: ${name}`,
        `الجوال: ${phone}`,
        email ? `البريد الإلكتروني: ${email}` : null,
        service ? `الخدمة المطلوبة: ${service}` : null,
        `الرسالة: ${message}`,
      ].filter(Boolean);

      const waLink = `https://wa.me/${OFFICE_INFO.whatsapp}?text=${encodeURIComponent(
        lines.join("\n")
      )}`;

      showMsg("success", "تم تجهيز طلبك بنجاح، سيتم تحويلك إلى واتساب لإتمام الإرسال.");
      contactForm.reset();
      window.open(waLink, "_blank", "noopener");
    });
  }

  /* ------------------------------ نموذج استفسار العقار (صفحة التفاصيل) ------------------------------ */
  const inquiryForm = document.querySelector("#inquiry-form");
  if (inquiryForm) {
    inquiryForm.dataset.loadedAt = Date.now().toString();
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const msgBox = inquiryForm.querySelector(".form-msg");
      const showMsg = (type, text) => {
        msgBox.textContent = text;
        msgBox.className = `form-msg show ${type}`;
      };

      const honeypot = inquiryForm.querySelector('input[name="website"]');
      if (honeypot && honeypot.value.trim() !== "") {
        showMsg("error", "تعذّر إرسال الطلب. يرجى المحاولة لاحقاً.");
        return;
      }
      const elapsed = Date.now() - Number(inquiryForm.dataset.loadedAt || 0);
      if (elapsed < 1500) {
        showMsg("error", "يرجى مراجعة البيانات وإعادة الإرسال.");
        return;
      }

      const name = inquiryForm.querySelector("#i-name").value.trim();
      const phone = inquiryForm.querySelector("#i-phone").value.trim();
      const message = inquiryForm.querySelector("#i-message").value.trim();
      const phonePattern = /^(05|9665|\+9665)\d{7,8}$/;

      if (name.length < 3) {
        showMsg("error", "يرجى إدخال الاسم الكامل.");
        return;
      }
      if (!phonePattern.test(phone.replace(/\s/g, ""))) {
        showMsg("error", "يرجى إدخال رقم جوال سعودي صحيح.");
        return;
      }

      const propertyTitle = inquiryForm.dataset.propertyTitle || "";
      const lines = [
        `استفسار عن عقار: ${propertyTitle}`,
        `الاسم: ${name}`,
        `الجوال: ${phone}`,
        message ? `ملاحظات: ${message}` : null,
      ].filter(Boolean);

      const waLink = `https://wa.me/${OFFICE_INFO.whatsapp}?text=${encodeURIComponent(
        lines.join("\n")
      )}`;
      showMsg("success", "شكراً لك، سيتم تحويلك إلى واتساب لإتمام الاستفسار.");
      inquiryForm.reset();
      window.open(waLink, "_blank", "noopener");
    });
  }

  /* ------------------------------ سلايدر آراء العملاء ------------------------------ */
  const track = document.querySelector(".testimonials-track");
  const prevBtn = document.querySelector("[data-testimonial-prev]");
  const nextBtn = document.querySelector("[data-testimonial-next]");
  if (track && prevBtn && nextBtn) {
    const scrollAmount = () => track.querySelector(".testimonial-card")?.offsetWidth + 26 || 340;
    prevBtn.addEventListener("click", () => track.scrollBy({ left: scrollAmount(), behavior: "smooth" }));
    nextBtn.addEventListener("click", () => track.scrollBy({ left: -scrollAmount(), behavior: "smooth" }));
  }

  initReveal();
});
