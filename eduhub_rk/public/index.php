<?php
// чистый HTML, всё динамическое делаем через JS
?>
<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>EduHub RK — портал университетов Казахстана</title>
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<header class="site-header">
  <div class="container header-inner">
    <div class="logo">EduHub <span>RK</span></div>
    <nav class="main-nav">
      <a href="index.php" class="active">Главная</a>
      <a href="compare.php">Сравнение</a>
      <a href="profile.php">Профиль</a>
      <a href="login.php">Админ</a>
    </nav>
  </div>
</header>

<section class="hero">
  <div class="container hero-inner">
    <div class="hero-text">
      <h1>DataHub вузов Казахстана</h1>
      <p>Единый портал, где вы найдёте информацию об университетах, академических программах, поступлении, 3D-турах, международном сотрудничестве и сможете сравнить вузы между собой.</p>
      <div class="hero-actions">
        <button id="scrollToUniversities" class="btn primary">Выбрать университет</button>
        <a href="compare.php" class="btn ghost">Перейти к сравнению</a>
      </div>
    </div>
    <div class="hero-visual">
      <div class="hero-card">
        <h3>AI-помощник абитуриента</h3>
        <p>Укажи город, бюджет, направление и балл — и ИИ подскажет, какие вузы лучше всего подходят под твой профиль.</p>
        <button id="openAiAssistant" class="btn small">Спросить ИИ</button>
      </div>
    </div>
  </div>
</section>

<section id="universitiesSection" class="section">
  <div class="container">
    <div class="section-header">
      <h2>Университеты</h2>
      <div class="filters">
        <input type="text" id="searchInput" placeholder="Поиск по названию или городу...">
        <select id="cityFilter">
          <option value="">Все города</option>
        </select>
      </div>
    </div>

    <div id="universitiesGrid" class="cards-grid">
      <!-- Карточки подставит JS -->
    </div>
  </div>
</section>

<!-- Модалка ИИ-помощника -->
<div id="aiModal" class="modal hidden">
  <div class="modal-backdrop" id="aiModalBackdrop"></div>
  <div class="modal-content">
    <button class="modal-close" id="aiModalClose">&times;</button>
    <h3>AI-помощник абитуриента</h3>
    <p>Заполните параметры, и помощник подберёт несколько университетов с объяснением, почему они вам подходят.</p>

    <div class="modal-form">
      <label>
        Город
        <input type="text" id="aiCity" placeholder="Например, Алматы">
      </label>
      <label>
        Бюджет в год (₸)
        <input type="number" id="aiBudget" placeholder="Например, 900000">
      </label>
      <label>
        Направление
        <input type="text" id="aiField" placeholder="IT, экономика, медицина...">
      </label>
      <label class="inline">
        <input type="checkbox" id="aiWantDorm">
        Нужна возможность проживания в общежитии
      </label>
      <label>
        Ваш примерный балл (ЕНТ / конкурсный)
        <input type="number" id="aiScore" placeholder="Например, 85">
      </label>
      <button id="aiSubmit" class="btn primary full">Получить рекомендации</button>
    </div>

    <div id="aiResultText" class="ai-result"></div>
    <div id="aiResultList" class="ai-result-list"></div>
  </div>
</div>

<footer class="site-footer">
  <div class="container">
    <p>EduHub RK · Портал университетов Казахстана · <?= date('Y') ?></p>
  </div>
</footer>

<script src="assets/js/main.js"></script>
</body>
</html>
