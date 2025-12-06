<?php
?>
<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Профиль абитуриента · EduHub RK</title>
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<header class="site-header">
  <div class="container header-inner">
    <div class="logo">EduHub <span>RK</span></div>
    <nav class="main-nav">
      <a href="index.php">Главная</a>
      <a href="compare.php">Сравнение</a>
      <a href="profile.php" class="active">Профиль</a>
      <a href="login.php">Админ</a>
    </nav>
  </div>
</header>

<section class="section">
  <div class="container" id="profileContainer">
    <h1>Профиль абитуриента</h1>
    <p class="muted">Сохраните ваши параметры поступления и следите за избранными университетами. Эти данные хранятся только на этом устройстве.</p>

    <div class="profile-layout">
      <!-- Левая колонка: настройки -->
      <div class="profile-card">
        <h2>Мои параметры</h2>
        <p class="muted">Эти данные будут подставляться в AI-помощника по умолчанию.</p>

        <div class="profile-form">
          <label>
            Город
            <input type="text" id="profileCity" placeholder="Например, Алматы">
          </label>
          <label>
            Бюджет в год (₸)
            <input type="number" id="profileBudget" placeholder="Например, 900000">
          </label>
          <label>
            Направление
            <input type="text" id="profileField" placeholder="IT, экономика, медицина...">
          </label>
          <label class="inline checkbox-row">
             <input type="checkbox" id="pfNeedDorm">
             <span>Нужна возможность проживания в общежитии</span>
          </label>

          <label>
            Примерный балл (ЕНТ / конкурсный)
            <input type="number" id="profileScore" placeholder="Например, 85">
          </label>

          <button id="profileSaveBtn" class="btn primary">Сохранить профиль</button>
          <p id="profileStatus" class="profile-status muted"></p>
        </div>
      </div>

      <!-- Правая колонка: избранные -->
      <div class="profile-card">
        <h2>Мои избранные университеты</h2>
        <p class="muted">Список вузов, которые вы отметили как избранные.</p>
        <div id="favoritesList"></div>
      </div>
    </div>
  </div>
</section>

<footer class="site-footer">
  <div class="container">
    <p>EduHub RK · Портал университетов Казахстана · <?= date('Y') ?></p>
  </div>
</footer>

<script src="assets/js/main.js"></script>
</body>
</html>
