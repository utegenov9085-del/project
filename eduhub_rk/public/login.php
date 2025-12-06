<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Вход в админ-панель · EduHub RK</title>
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<header class="site-header">
  <div class="container header-inner">
    <div class="logo">EduHub <span>RK</span></div>
    <nav class="main-nav">
      <a href="index.php">Главная</a>
      <a href="compare.php">Сравнение</a>
      <a href="profile.php">Профиль</a>
      <a href="login.php" class="active">Админ</a>
    </nav>
  </div>
</header>

<section class="section">
  <div class="container auth-container">
    <h2>Вход в админ-панель</h2>
    <p class="muted">Для примера используйте admin@eduhub.kz / admin123</p>

    <div class="auth-form">
      <label>
        Email
        <input type="email" id="adminEmail" placeholder="admin@eduhub.kz">
      </label>
      <label>
        Пароль
        <input type="password" id="adminPassword" placeholder="Пароль">
      </label>
      <button id="adminLoginBtn" class="btn primary full">Войти</button>
      <p id="adminLoginError" class="error-text"></p>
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
