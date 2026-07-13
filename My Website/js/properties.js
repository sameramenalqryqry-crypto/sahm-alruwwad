/*
  منطق صفحة العقارات: تعبئة الفلاتر ديناميكياً من بيانات data.js،
  تطبيق التصفية والترتيب، وترقيم الصفحات.
*/
function initPropertiesPage() {
  const grid = document.getElementById("properties-grid");
  const typeSelect = document.getElementById("filter-type");
  const statusSelect = document.getElementById("filter-status");
  const districtSelect = document.getElementById("filter-district");
  const sortSelect = document.getElementById("filter-sort");
  const resetBtn = document.getElementById("filter-reset");
  const resultsCount = document.getElementById("results-count");
  const paginationEl = document.getElementById("pagination");
  if (!grid) return;

  // تعبئة قوائم النوع والحي تلقائياً من العقارات المتوفرة في data.js
  const types = [...new Set(PROPERTIES.map((p) => p.type))];
  const districts = [...new Set(PROPERTIES.map((p) => p.district))];
  types.forEach((t) => typeSelect.insertAdjacentHTML("beforeend", `<option value="${t}">${t}</option>`));
  districts.forEach((d) => districtSelect.insertAdjacentHTML("beforeend", `<option value="${d}">${d}</option>`));

  let currentPage = 1;

  function getFiltered() {
    let list = PROPERTIES.slice();
    if (typeSelect.value) list = list.filter((p) => p.type === typeSelect.value);
    if (statusSelect.value) list = list.filter((p) => p.status === statusSelect.value);
    if (districtSelect.value) list = list.filter((p) => p.district === districtSelect.value);

    if (sortSelect.value === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortSelect.value === "price-desc") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => b.id - a.id);

    return list;
  }

  function renderPagination(totalPages) {
    if (totalPages <= 1) {
      paginationEl.innerHTML = "";
      return;
    }
    let html = "";
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="${i === currentPage ? "active" : ""}" data-page="${i}" aria-label="صفحة ${i}">${i}</button>`;
    }
    paginationEl.innerHTML = html;
    paginationEl.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentPage = parseInt(btn.dataset.page, 10);
        render();
        grid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function render() {
    const filtered = getFiltered();
    resultsCount.textContent = `${filtered.length} عقار متاح`;
    const totalPages = Math.max(1, Math.ceil(filtered.length / PROPERTIES_PER_PAGE));
    currentPage = Math.min(currentPage, totalPages);
    const start = (currentPage - 1) * PROPERTIES_PER_PAGE;
    renderPropertiesInto(grid, filtered.slice(start, start + PROPERTIES_PER_PAGE));
    renderPagination(totalPages);
  }

  [typeSelect, statusSelect, districtSelect, sortSelect].forEach((el) => {
    el.addEventListener("change", () => {
      currentPage = 1;
      render();
    });
  });

  resetBtn.addEventListener("click", () => {
    typeSelect.value = "";
    statusSelect.value = "";
    districtSelect.value = "";
    sortSelect.value = "";
    currentPage = 1;
    render();
  });

  // دعم الوصول المباشر مع عوامل تصفية عبر رابط، مثال: properties.html?status=rent
  const params = new URLSearchParams(window.location.search);
  if (params.get("status")) statusSelect.value = params.get("status");
  if (params.get("type")) typeSelect.value = params.get("type");
  if (params.get("district")) districtSelect.value = params.get("district");

  render();
}
