// ⚠️ При необходимости поменяй путь под свою структуру
const API_BASE = "/eduhub_rk/project/eduhub_rk/api";

// ===== Утилиты localStorage =====

function getCompareIds() {
  const raw = localStorage.getItem("compare_ids");
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function setCompareIds(ids) {
  localStorage.setItem("compare_ids", JSON.stringify(ids));
}

function getFavoriteIds() {
  const raw = localStorage.getItem("favorite_ids");
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function setFavoriteIds(ids) {
  localStorage.setItem("favorite_ids", JSON.stringify(ids));
}

function getUserProfile() {
  const raw = localStorage.getItem("user_profile");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function setUserProfile(profile) {
  localStorage.setItem("user_profile", JSON.stringify(profile));
}

// ===== Роутинг по страницам =====

document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname;

  if (
    path.endsWith("/index.php") ||
    path.endsWith("/public/") ||
    path.endsWith("/eduhub_rk/")
  ) {
    initIndexPage();
  } else if (path.endsWith("/university.php")) {
    initUniversityPage();
  } else if (path.endsWith("/compare.php")) {
    initComparePage();
  } else if (path.endsWith("/login.php")) {
    initLoginPage();
  } else if (path.endsWith("/admin.php")) {
    initAdminPage();
  } else if (path.endsWith("/profile.php")) {
    initProfilePage();
  }
});

// ===== Главная =====

async function initIndexPage() {
  const scrollBtn = document.getElementById("scrollToUniversities");
  if (scrollBtn) {
    scrollBtn.addEventListener("click", () => {
      const section = document.getElementById("universitiesSection");
      if (section) section.scrollIntoView({ behavior: "smooth" });
    });
  }

  setupAiModal();
  loadUniversitiesList();
}

async function loadUniversitiesList() {
  const grid = document.getElementById("universitiesGrid");
  const cityFilter = document.getElementById("cityFilter");
  const searchInput = document.getElementById("searchInput");
  if (!grid) return;

  grid.innerHTML = "<p>Загрузка университетов...</p>";

  const res = await fetch(`${API_BASE}/universities/list.php`);
  const data = await res.json();

  if (!Array.isArray(data)) {
    grid.innerHTML = "<p>Ошибка загрузки данных.</p>";
    return;
  }

  let universities = data;

  // наполняем список городов
  const cities = [...new Set(universities.map((u) => u.city))].sort();
  if (cityFilter) {
    cityFilter.innerHTML =
      '<option value="">Все города</option>' +
      cities.map((c) => `<option value="${c}">${c}</option>`).join("");
  }

  function render() {
    const query = (searchInput?.value || "").toLowerCase();
    const city = cityFilter?.value || "";
    const ids = getCompareIds();
    const favIds = getFavoriteIds();

    const filtered = universities.filter((u) => {
      const matchQuery =
        u.name.toLowerCase().includes(query) ||
        (u.city && u.city.toLowerCase().includes(query));
      const matchCity = city === "" || u.city === city;
      return matchQuery && matchCity;
    });

    if (filtered.length === 0) {
      grid.innerHTML = "<p>Ничего не найдено.</p>";
      return;
    }

    grid.innerHTML = filtered
      .map((u) => {
        const selected = ids.includes(Number(u.id));
        const isFav = favIds.includes(Number(u.id));

        return `
        <article class="card">
          <div class="card-header">
            <h3>${u.name}</h3>
            <p class="muted">${u.city}</p>
          </div>
          <div class="card-body">
            <p><strong>Средняя стоимость:</strong> ${
              u.avg_tuition ? u.avg_tuition + " ₸" : "—"
            }</p>
            <p><strong>Общежитие:</strong> ${
              u.has_dormitory ? "есть" : "нет"
            }</p>
            <p><strong>Международные программы:</strong> ${
              u.has_international_programs ? "есть" : "нет"
            }</p>
          </div>
          <div class="card-footer">
            <a href="university.php?id=${u.id}" class="btn small">Подробнее</a>
            <button class="btn small ${
              selected ? "secondary" : "ghost"
            }" data-compare-id="${u.id}">
              ${selected ? "Убрать из сравнения" : "В сравнение"}
            </button>
            <button class="btn small favorite-btn ${
              isFav ? "fav-active" : ""
            }" data-fav-id="${u.id}">
              ${isFav ? "В избранном" : "В избранное"}
            </button>
          </div>
        </article>
      `;
      })
      .join("");

    // сравнение
    grid.querySelectorAll("button[data-compare-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-compare-id"));
        let ids = getCompareIds();
        if (ids.includes(id)) {
          ids = ids.filter((x) => x !== id);
        } else {
          if (ids.length >= 4) {
            alert("Можно сравнивать не более 4 вузов одновременно.");
            return;
          }
          ids.push(id);
        }
        setCompareIds(ids);
        render();
      });
    });

    // избранное
    grid.querySelectorAll("button[data-fav-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-fav-id"));
        let favIds = getFavoriteIds();
        if (favIds.includes(id)) {
          favIds = favIds.filter((x) => x !== id);
        } else {
          favIds.push(id);
        }
        setFavoriteIds(favIds);
        render();
      });
    });
  }

  if (searchInput) searchInput.addEventListener("input", render);
  if (cityFilter) cityFilter.addEventListener("change", render);

  render();
}

// ===== Страница университета (с вкладками) =====

async function initUniversityPage() {
  const container = document.getElementById("universityContainer");
  if (!container) return;

  const id = container.getAttribute("data-university-id");
  if (!id) return;

  container.innerHTML = "<p>Загрузка...</p>";

  const res = await fetch(`${API_BASE}/universities/details.php?id=${id}`);
  const data = await res.json();

  if (data.status !== "ok") {
    container.innerHTML = `<p>Ошибка: ${
      data.message || "не удалось загрузить данные"
    }.</p>`;
    return;
  }

  const u = data.university;
  const progs = data.programs || [];
  const adm = data.admission;
  const tours = data.tours || [];
  const partners = data.partners || [];

  const avgTuition =
    u.avg_tuition && Number(u.avg_tuition) > 0 ? `${u.avg_tuition} ₸` : "—";
  const dorm = u.has_dormitory ? "есть" : "нет";
  const intl = u.has_international_programs ? "есть" : "нет";
  const passing = u.avg_passing_score || "—";

  container.innerHTML = `
    <div class="uni-header">
      <h1>${u.name}</h1>
      <p class="muted">${u.city}${
    u.country ? ", " + u.country : ""
  }</p>
    </div>

    <div class="uni-card">
      <div class="uni-meta">
        <div class="uni-meta-item">
          <span class="label">Город</span>
          <span class="value">${u.city}</span>
        </div>
        <div class="uni-meta-item">
          <span class="label">Средняя стоимость</span>
          <span class="value">${avgTuition}</span>
        </div>
        <div class="uni-meta-item">
          <span class="label">Общежитие</span>
          <span class="value">${dorm}</span>
        </div>
        <div class="uni-meta-item">
          <span class="label">Проходной балл</span>
          <span class="value">${passing}</span>
        </div>
        <div class="uni-meta-item">
          <span class="label">Международные программы</span>
          <span class="value">${intl}</span>
        </div>
      </div>

      <div class="tabs">
        <div class="tabs-nav">
          <button class="tab-btn active" data-tab="about">Об университете</button>
          <button class="tab-btn" data-tab="programs">Программы</button>
          <button class="tab-btn" data-tab="admissions">Поступление</button>
          <button class="tab-btn" data-tab="tours">3D-тур</button>
          <button class="tab-btn" data-tab="international">Международное сотрудничество</button>
        </div>

        <div class="tabs-body">
          <!-- Об университете -->
          <div class="tabs-pane active" data-tab="about">
            <section class="uni-section-card">
              <h2>1. Об университете</h2>
              <p><strong>Миссия:</strong> ${u.mission || "не указана"}</p>
              <p><strong>История:</strong> ${u.history || "не указана"}</p>
              <p><strong>Лидерство:</strong> ${u.leadership || "не указано"}</p>
              <p><strong>Достижения:</strong> ${u.achievements || "не указаны"}</p>
              <p><strong>Сайт:</strong> ${
                u.website
                  ? `<a href="${u.website}" target="_blank">${u.website}</a>`
                  : "не указан"
              }</p>
            </section>
          </div>

          <!-- Программы -->
          <div class="tabs-pane" data-tab="programs">
            <section class="uni-section-card">
              <h2>2. Академические программы</h2>
              ${
                progs.length === 0
                  ? "<p>Нет данных о программах.</p>"
                  : `
                <table class="table">
                  <thead>
                    <tr>
                      <th>Программа</th>
                      <th>Уровень</th>
                      <th>Направление</th>
                      <th>Длительность</th>
                      <th>Стоимость</th>
                      <th>Язык</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${progs
                      .map(
                        (p) => `
                      <tr>
                        <td>${p.name}</td>
                        <td>${p.level}</td>
                        <td>${p.field || "—"}</td>
                        <td>${
                          p.duration_years
                            ? p.duration_years + " года"
                            : "—"
                        }</td>
                        <td>${p.tuition ? p.tuition + " ₸" : "—"}</td>
                        <td>${p.language || "—"}</td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              `
              }
            </section>
          </div>

          <!-- Поступление -->
          <div class="tabs-pane" data-tab="admissions">
            <section class="uni-section-card">
              <h2>3. Приём и поступление</h2>
              ${
                adm
                  ? `
                <p><strong>Требования:</strong> ${adm.requirements || "—"}</p>
                <p><strong>Сроки:</strong> ${adm.deadlines || "—"}</p>
                <p><strong>Процесс:</strong> ${adm.process || "—"}</p>
                <p><strong>Стипендии и гранты:</strong> ${
                  adm.scholarships || "—"
                }</p>
                <p><strong>Контакты:</strong> ${adm.contacts || "—"}</p>
                <p><strong>Онлайн-заявка:</strong> ${
                  adm.application_link
                    ? `<a href="${adm.application_link}" target="_blank">${adm.application_link}</a>`
                    : "—"
                }</p>
              `
                  : "<p>Информация о приёме не добавлена.</p>"
              }
            </section>
          </div>

          <!-- 3D-тур -->
          <div class="tabs-pane" data-tab="tours">
            <section class="uni-section-card">
              <h2>4. 3D-тур / виртуальный тур</h2>
              ${
                tours.length === 0
                  ? "<p>Виртуальные туры пока не добавлены.</p>"
                  : `
                <ul>
                  ${tours
                    .map(
                      (t) => `
                    <li>
                      <strong>${t.tour_type}</strong>:
                      ${
                        t.tour_url
                          ? `<a href="${t.tour_url}" target="_blank">${t.tour_url}</a>`
                          : "ссылка не указана"
                      }
                      <br>${t.description || ""}
                    </li>
                  `
                    )
                    .join("")}
                </ul>
              `
              }
            </section>
          </div>

          <!-- Международное -->
          <div class="tabs-pane" data-tab="international">
            <section class="uni-section-card">
              <h2>5. Международное сотрудничество</h2>
              ${
                partners.length === 0
                  ? "<p>Данные о партнёрах пока не добавлены.</p>"
                  : `
                <ul>
                  ${partners
                    .map(
                      (p) => `
                    <li>
                      <strong>${p.partner_name}</strong> (${
                        p.country || "страна не указана"
                      }) — ${p.program_type || "формат не указан"}
                      <br>${p.description || ""}
                      ${
                        p.website
                          ? `<br><a href="${p.website}" target="_blank">${p.website}</a>`
                          : ""
                      }
                    </li>
                  `
                    )
                    .join("")}
                </ul>
              `
              }
            </section>
          </div>
        </div>
      </div>
    </div>
  `;

  // Включаем переключение вкладок
  const tabButtons = container.querySelectorAll(".tab-btn");
  const tabPanes = container.querySelectorAll(".tabs-pane");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-tab");
      tabButtons.forEach((b) => b.classList.remove("active"));
      tabPanes.forEach((pane) => {
        if (pane.getAttribute("data-tab") === tab) {
          pane.classList.add("active");
        } else {
          pane.classList.remove("active");
        }
      });
      btn.classList.add("active");
    });
  });
}

// ===== Сравнение (с подсветкой лучших) =====

async function initComparePage() {
  const wrapper = document.getElementById("compareTableWrapper");
  if (!wrapper) return;

  let ids = getCompareIds();
  if (!ids.length) {
    wrapper.innerHTML =
      "<p>Вы ещё не выбрали вузы для сравнения. Перейдите на главную и добавьте вузы.</p>";
    return;
  }

  const res = await fetch(`${API_BASE}/compare/compare.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });
  const data = await res.json();

  if (data.status !== "ok") {
    wrapper.innerHTML = `<p>Ошибка: ${
      data.message || "не удалось загрузить данные"
    }</p>`;
    return;
  }

  const items = data.items || [];
  if (!items.length) {
    wrapper.innerHTML = "<p>Нет данных для сравнения.</p>";
    return;
  }

  const tuitions = items.map((u) =>
    Number.isFinite(Number(u.avg_tuition)) ? Number(u.avg_tuition) : null
  );
  const scores = items.map((u) =>
    Number.isFinite(Number(u.avg_passing_score))
      ? Number(u.avg_passing_score)
      : null
  );
  const dorms = items.map((u) => !!u.has_dormitory);
  const intl = items.map((u) => !!u.has_international_programs);

  const validTuitions = tuitions.filter((v) => v !== null && v > 0);
  const validScores = scores.filter((v) => v !== null && v > 0);

  let minTuition = null;
  let maxScore = null;

  if (validTuitions.length) {
    minTuition = Math.min(...validTuitions);
  }
  if (validScores.length) {
    maxScore = Math.max(...validScores);
  }

  const bestTuitionIdx = [];
  const bestScoreIdx = [];
  const bestDormIdx = [];
  const bestIntlIdx = [];

  items.forEach((u, idx) => {
    if (minTuition !== null && tuitions[idx] === minTuition) {
      bestTuitionIdx.push(idx);
    }
    if (maxScore !== null && scores[idx] === maxScore) {
      bestScoreIdx.push(idx);
    }
    if (dorms[idx]) bestDormIdx.push(idx);
    if (intl[idx]) bestIntlIdx.push(idx);
  });

  const summaryParts = [];

  if (bestTuitionIdx.length) {
    const names = bestTuitionIdx.map((i) => items[i].name).join(", ");
    summaryParts.push(
      `Наименьшая средняя стоимость обучения — в вузе(ах): ${names} (${minTuition} ₸).`
    );
  }

  if (bestScoreIdx.length) {
    const names = bestScoreIdx.map((i) => items[i].name).join(", ");
    summaryParts.push(
      `Самый высокий средний проходной балл — у: ${names} (${maxScore}).`
    );
  }

  if (bestDormIdx.length) {
    const names = bestDormIdx.map((i) => items[i].name).join(", ");
    summaryParts.push(`Общежитие есть в следующих вузах: ${names}.`);
  }

  if (bestIntlIdx.length) {
    const names = bestIntlIdx.map((i) => items[i].name).join(", ");
    summaryParts.push(
      `Международные программы развиты в вузах: ${names}.`
    );
  }

  const summaryText =
    summaryParts.length > 0
      ? summaryParts.join(" ")
      : "Пока недостаточно данных, чтобы сделать выводы. Сравните параметры в таблице ниже.";

  const headerCols = items.map((u) => `<th>${u.name}</th>`).join("");

  function yesNo(v) {
    return v ? "Да" : "Нет";
  }

  const cityRow = items.map((u) => `<td>${u.city}</td>`).join("");

  const tuitionRow = items
    .map((u, idx) => {
      const value = u.avg_tuition || "—";
      const cls = bestTuitionIdx.includes(idx) ? "best-cell" : "";
      return `<td class="${cls}">${value}</td>`;
    })
    .join("");

  const dormRow = items
    .map((u, idx) => {
      const cls = bestDormIdx.includes(idx) ? "best-cell" : "";
      return `<td class="${cls}">${yesNo(u.has_dormitory)}</td>`;
    })
    .join("");

  const scoreRow = items
    .map((u, idx) => {
      const value = u.avg_passing_score || "—";
      const cls = bestScoreIdx.includes(idx) ? "best-cell" : "";
      return `<td class="${cls}">${value}</td>`;
    })
    .join("");

  const intlRow = items
    .map((u, idx) => {
      const cls = bestIntlIdx.includes(idx) ? "best-cell" : "";
      return `<td class="${cls}">${yesNo(u.has_international_programs)}</td>`;
    })
    .join("");

  wrapper.innerHTML = `
    <p class="compare-summary">${summaryText}</p>
    <table class="table compare-table">
      <thead>
        <tr>
          <th>Параметр</th>
          ${headerCols}
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Город</td>
          ${cityRow}
        </tr>
        <tr>
          <td>Средняя стоимость (₸)</td>
          ${tuitionRow}
        </tr>
        <tr>
          <td>Общежитие</td>
          ${dormRow}
        </tr>
        <tr>
          <td>Проходной балл</td>
          ${scoreRow}
        </tr>
        <tr>
          <td>Междунар. программы</td>
          ${intlRow}
        </tr>
      </tbody>
    </table>
    <button class="btn ghost" id="clearCompareBtn">Очистить список сравнения</button>
  `;

  document
    .getElementById("clearCompareBtn")
    .addEventListener("click", () => {
      setCompareIds([]);
      location.reload();
    });
}

// ===== ИИ-модалка (с подстановкой профиля) =====

function setupAiModal() {
  const openBtn = document.getElementById("openAiAssistant");
  const modal = document.getElementById("aiModal");
  if (!openBtn || !modal) return;

  const closeBtn = document.getElementById("aiModalClose");
  const backdrop = document.getElementById("aiModalBackdrop");
  const submitBtn = document.getElementById("aiSubmit");
  const resultText = document.getElementById("aiResultText");
  const resultList = document.getElementById("aiResultList");

  const cityInput = document.getElementById("aiCity");
  const budgetInput = document.getElementById("aiBudget");
  const fieldInput = document.getElementById("aiField");
  const wantDormInput = document.getElementById("aiWantDorm");
  const scoreInput = document.getElementById("aiScore");

  function open() {
    // подставляем профиль, если он сохранён
    const profile = getUserProfile();
    if (profile) {
      cityInput.value = profile.city || "";
      budgetInput.value = profile.budget || "";
      fieldInput.value = profile.field || "";
      wantDormInput.checked = !!profile.want_dorm;
      scoreInput.value = profile.score_min || "";
    }

    modal.classList.remove("hidden");
    resultText.textContent = "";
    resultList.innerHTML = "";
  }
  function close() {
    modal.classList.add("hidden");
  }

  openBtn.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", close);

  submitBtn.addEventListener("click", async () => {
    const payload = {
      city: cityInput.value.trim(),
      budget: budgetInput.value ? Number(budgetInput.value) : null,
      field: fieldInput.value.trim(),
      want_dorm: wantDormInput.checked,
      score_min: scoreInput.value ? Number(scoreInput.value) : null,
    };

    resultText.textContent = "Подбираю вузы...";
    resultList.innerHTML = "";

    const res = await fetch(`${API_BASE}/ai/advisor.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    resultText.textContent =
      data.message || "Ошибка при получении рекомендаций.";
    const items = data.recommendations || data.items || [];

    if (!items.length) {
      resultList.innerHTML = "";
      return;
    }

    const currentCompare = getCompareIds();

    resultList.innerHTML = items
      .map((u) => {
        const selected = currentCompare.includes(Number(u.id));
        return `
        <article class="card ai-card">
          <div class="card-header">
            <h3>${u.name}</h3>
            <p class="muted">${u.city}</p>
          </div>
          <div class="card-body">
            <p><strong>Рейтинг соответствия:</strong> ${u.score}</p>
            <p><strong>Стоимость:</strong> ${
              u.avg_tuition ? u.avg_tuition + " ₸" : "—"
            }</p>
            <p><strong>Общежитие:</strong> ${
              u.has_dormitory ? "есть" : "нет"
            }</p>
            <p><strong>Междунар. программы:</strong> ${
              u.has_international_programs ? "есть" : "нет"
            }</p>
            <p class="muted">${u.reason || ""}</p>
          </div>
          <div class="card-footer">
            <a href="university.php?id=${u.id}" class="btn small">Открыть вуз</a>
            <button class="btn small ${
              selected ? "secondary" : "ghost"
            }" data-ai-compare-id="${u.id}">
              ${selected ? "Убрать из сравнения" : "В сравнение"}
            </button>
          </div>
        </article>
      `;
      })
      .join("");

    resultList
      .querySelectorAll("button[data-ai-compare-id]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.getAttribute("data-ai-compare-id"));
          let ids = getCompareIds();
          if (ids.includes(id)) {
            ids = ids.filter((x) => x !== id);
          } else {
            if (ids.length >= 4) {
              alert("Можно сравнивать не более 4 вузов одновременно.");
              return;
            }
            ids.push(id);
          }
          setCompareIds(ids);
          close();
        });
      });
  });
}

// ===== Страница профиля =====

async function initProfilePage() {
  const cityInput = document.getElementById("profileCity");
  const budgetInput = document.getElementById("profileBudget");
  const fieldInput = document.getElementById("profileField");
  const wantDormInput = document.getElementById("profileWantDorm");
  const scoreInput = document.getElementById("profileScore");
  const saveBtn = document.getElementById("profileSaveBtn");
  const statusEl = document.getElementById("profileStatus");
  const favoritesList = document.getElementById("favoritesList");

  if (!cityInput || !saveBtn || !favoritesList) return;

  // подгружаем профиль, если он уже сохранён
  const profile = getUserProfile();
  if (profile) {
    cityInput.value = profile.city || "";
    budgetInput.value = profile.budget || "";
    fieldInput.value = profile.field || "";
    wantDormInput.checked = !!profile.want_dorm;
    scoreInput.value = profile.score_min || "";
  }

  saveBtn.addEventListener("click", () => {
    const newProfile = {
      city: cityInput.value.trim(),
      budget: budgetInput.value ? Number(budgetInput.value) : null,
      field: fieldInput.value.trim(),
      want_dorm: wantDormInput.checked,
      score_min: scoreInput.value ? Number(scoreInput.value) : null,
    };
    setUserProfile(newProfile);
    statusEl.textContent = "Профиль сохранён. Эти параметры будут подставляться в AI-помощника.";
  });

  async function loadFavorites() {
    const ids = getFavoriteIds();
    if (!ids.length) {
      favoritesList.innerHTML =
        "<p class='muted'>Вы ещё не добавили вузы в избранное. Откройте главную страницу и нажмите «В избранное» на интересующих вас университетах.</p>";
      return;
    }

    favoritesList.innerHTML = "<p>Загрузка избранных вузов...</p>";

    const res = await fetch(`${API_BASE}/universities/favorites.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    const data = await res.json();

    if (data.status !== "ok") {
      favoritesList.innerHTML =
        "<p>Не удалось загрузить избранные вузы. Попробуйте обновить страницу.</p>";
      return;
    }

    const items = data.items || [];
    if (!items.length) {
      favoritesList.innerHTML =
        "<p class='muted'>Избранные вузы не найдены. Возможно, они были удалены из базы данных.</p>";
      return;
    }

    favoritesList.innerHTML = items
      .map(
        (u) => `
        <article class="card">
          <div class="card-header">
            <h3>${u.name}</h3>
            <p class="muted">${u.city}</p>
          </div>
          <div class="card-body">
            <p><strong>Средняя стоимость:</strong> ${
              u.avg_tuition ? u.avg_tuition + " ₸" : "—"
            }</p>
            <p><strong>Общежитие:</strong> ${
              u.has_dormitory ? "есть" : "нет"
            }</p>
            <p><strong>Международные программы:</strong> ${
              u.has_international_programs ? "есть" : "нет"
            }</p>
            <p><strong>Проходной балл:</strong> ${
              u.avg_passing_score || "—"
            }</p>
          </div>
          <div class="card-footer">
            <a href="university.php?id=${u.id}" class="btn small">Открыть вуз</a>
            <button class="btn small ghost" data-fav-remove-id="${u.id}">
              Убрать из избранного
            </button>
          </div>
        </article>
      `
      )
      .join("");

    favoritesList
      .querySelectorAll("button[data-fav-remove-id]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.getAttribute("data-fav-remove-id"));
          let favIds = getFavoriteIds();
          favIds = favIds.filter((x) => x !== id);
          setFavoriteIds(favIds);
          loadFavorites();
        });
      });
  }

  loadFavorites();
}

// ===== Авторизация админа (упрощённо) =====

function initLoginPage() {
  const emailInput = document.getElementById("adminEmail");
  const passInput = document.getElementById("adminPassword");
  const btn = document.getElementById("adminLoginBtn");
  const errorEl = document.getElementById("adminLoginError");

  if (!emailInput || !passInput || !btn) return;

  btn.addEventListener("click", () => {
    const email = emailInput.value.trim();
    const pass = passInput.value.trim();

    // Демо: просто жёсткая проверка. Можно прикрутить отдельный API.
    if (email === "admin@eduhub.kz" && pass === "admin123") {
      localStorage.setItem("eduhub_admin", "true");
      window.location.href = "admin.php";
    } else {
      errorEl.textContent =
        "Неверные данные. Попробуйте admin@eduhub.kz / admin123";
    }
  });
}

function initAdminPage() {
  const guard = document.getElementById("adminGuard");
  if (!guard) return;

  const isAdmin = localStorage.getItem("eduhub_admin") === "true";
  if (!isAdmin) {
    guard.innerHTML =
      "<p>Доступ только для администратора. Перейдите на страницу входа.</p>";
    return;
  }

  guard.innerHTML = `
    <h2>Админ-панель</h2>
    <p class="muted">Здесь вы можете добавлять новые университеты.</p>

    <div class="admin-form">
      <label>
        Название
        <input type="text" id="admName">
      </label>
      <label>
        Краткое название
        <input type="text" id="admShortName">
      </label>
      <label>
        Slug (латиницей, для URL)
        <input type="text" id="admSlug" placeholder="например, kaznu">
      </label>
      <label>
        Город
        <input type="text" id="admCity">
      </label>
      <label>
        Средняя стоимость (₸)
        <input type="number" id="admTuition">
      </label>
      <label class="inline">
        <input type="checkbox" id="admDorm"> Общежитие есть
      </label>
      <label>
        Средний проходной балл
        <input type="number" id="admScore">
      </label>
      <label class="inline">
        <input type="checkbox" id="admIntl"> Есть международные программы
      </label>
      <label>
        Сайт
        <input type="text" id="admWebsite" placeholder="https://...">
      </label>

      <button id="admSubmit" class="btn primary">Добавить университет</button>
      <p id="admResult" class="muted"></p>
    </div>
  `;

  document.getElementById("admSubmit").addEventListener("click", async () => {
    const name = document.getElementById("admName").value.trim();
    const shortName = document.getElementById("admShortName").value.trim();
    const slug = document.getElementById("admSlug").value.trim();
    const city = document.getElementById("admCity").value.trim();
    const tuition = document.getElementById("admTuition").value;
    const dorm = document.getElementById("admDorm").checked;
    const score = document.getElementById("admScore").value;
    const intl = document.getElementById("admIntl").checked;
    const website = document.getElementById("admWebsite").value.trim();
    const resultEl = document.getElementById("admResult");

    if (!name || !city) {
      resultEl.textContent = "Название и город обязательны.";
      resultEl.classList.add("error-text");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("short_name", shortName);
    formData.append("slug", slug);
    formData.append("city", city);
    formData.append("avg_tuition", tuition || "");
    if (dorm) formData.append("has_dormitory", "1");
    formData.append("avg_passing_score", score || "");
    if (intl) formData.append("has_international_programs", "1");
    formData.append("website", website);

    resultEl.textContent = "Сохраняю...";
    resultEl.classList.remove("error-text");

    try {
      const res = await fetch(`${API_BASE}/admin/add_university.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.status === "ok") {
        resultEl.textContent =
          "Университет добавлен. Обновите главную страницу, чтобы увидеть его в списке.";

        document.getElementById("admName").value = "";
        document.getElementById("admShortName").value = "";
        document.getElementById("admSlug").value = "";
        document.getElementById("admCity").value = "";
        document.getElementById("admTuition").value = "";
        document.getElementById("admDorm").checked = false;
        document.getElementById("admScore").value = "";
        document.getElementById("admIntl").checked = false;
        document.getElementById("admWebsite").value = "";
      } else {
        resultEl.textContent =
          "Ошибка: " + (data.message || "не удалось сохранить");
        resultEl.classList.add("error-text");
      }
    } catch (e) {
      resultEl.textContent = "Ошибка сети. Проверьте сервер.";
      resultEl.classList.add("error-text");
    }
  });
}
