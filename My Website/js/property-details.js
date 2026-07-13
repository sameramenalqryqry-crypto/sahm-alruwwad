/*
  يبني صفحة تفاصيل العقار ديناميكياً بالاعتماد على المعرّف (id) في رابط الصفحة
  مثال: property-details.html?id=3
*/
function initPropertyDetails() {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get("id"), 10);
  const property = PROPERTIES.find((p) => p.id === id) || PROPERTIES[0];
  if (!property) return;

  document.title = `${property.title} | مكتب سهم الرواد العقارية`;
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) descMeta.setAttribute("content", property.description.slice(0, 155));

  const breadcrumbCurrent = document.getElementById("breadcrumb-current");
  if (breadcrumbCurrent) breadcrumbCurrent.textContent = property.title;

  /* المعرض */
  const mainImg = document.getElementById("gallery-main-img");
  mainImg.src = property.gallery[0];
  mainImg.alt = property.title + " - صورة رئيسية";

  const thumbsContainer = document.getElementById("gallery-thumbs");
  const thumbImages = property.gallery.slice(1, 4);
  thumbsContainer.innerHTML = thumbImages
    .map((img, i) => {
      const showMore = i === thumbImages.length - 1 && property.gallery.length > 4;
      return `<button type="button" data-img="${img}" aria-label="عرض صورة ${i + 2}">
        <img src="${img}" alt="${property.title} - صورة ${i + 2}" loading="lazy">
        ${showMore ? `<span class="gallery-more">+${property.gallery.length - 4}</span>` : ""}
      </button>`;
    })
    .join("");
  thumbsContainer.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      mainImg.src = btn.dataset.img;
    });
  });

  /* رأس الصفحة */
  document.getElementById("property-title").textContent = property.title;
  document.getElementById("property-location").innerHTML =
    icon("location") + `<span>${property.district}، ${property.city}</span>`;
  const badgeEl = document.getElementById("property-badge");
  badgeEl.textContent = statusLabel(property.status);
  badgeEl.className = `badge ${property.status === "sale" ? "badge-sale" : "badge-rent"}`;
  document.getElementById("property-price").innerHTML = formatPrice(property);

  /* معلومات العقار */
  const chips = [{ icon: "building", label: "النوع", value: property.type }];
  if (property.area) chips.push({ icon: "area", label: "المساحة", value: property.area + " م²" });
  if (property.bedrooms) chips.push({ icon: "bed", label: "غرف النوم", value: property.bedrooms });
  if (property.bathrooms) chips.push({ icon: "bath", label: "الحمامات", value: property.bathrooms });
  if (property.floors) chips.push({ icon: "floor", label: "الأدوار", value: property.floors });
  if (property.units) chips.push({ icon: "building", label: "عدد الوحدات", value: property.units });
  document.getElementById("info-grid").innerHTML = chips
    .map((c) => `<div class="info-chip">${icon(c.icon)}<strong>${c.value}</strong><span>${c.label}</span></div>`)
    .join("");

  /* الوصف والمميزات */
  document.getElementById("property-description").textContent = property.description;
  document.getElementById("features-grid").innerHTML = property.features
    .map((f) => `<div class="feature-tag">${icon("check")}<span>${f}</span></div>`)
    .join("");

  /* أزرار التواصل + الخريطة */
  document.getElementById("call-btn").href = "tel:+966504350074";
  document.getElementById("whatsapp-btn").href = propertyWhatsappLink(property);

  const inquiryForm = document.getElementById("inquiry-form");
  if (inquiryForm) inquiryForm.dataset.propertyTitle = property.title;

  const mapFrame = document.getElementById("property-map-frame");
  if (mapFrame) {
    mapFrame.src = `https://www.google.com/maps?q=${encodeURIComponent(
      property.district + " " + property.city
    )}&output=embed`;
  }

  /* عقارات ذات صلة */
  let related = PROPERTIES.filter((p) => p.id !== property.id && p.type === property.type).slice(0, 3);
  if (!related.length) related = PROPERTIES.filter((p) => p.id !== property.id).slice(0, 3);
  const relatedContainer = document.getElementById("related-properties");
  if (relatedContainer) renderPropertiesInto(relatedContainer, related);

  initReveal();
}
