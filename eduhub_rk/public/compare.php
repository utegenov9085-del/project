<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Сравнение вузов · EduHub RK</title>
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<header class="site-header">
  <div class="container header-inner">
    <div class="logo">EduHub <span>RK</span></div>
    <nav class="main-nav">
      <a href="index.php">Главная</a>
      <a href="compare.php" class="active">Сравнение</a>
      <a href="profile.php">Профиль</a>
      <a href="login.php">Админ</a>
    </nav>
  </div>
</header>

<section class="section">
  <div class="container">
    <div class="section-header">
      <h2>Сравнение выбранных вузов</h2>
      <p class="muted">Выберите вузы на главной странице и добавьте их в сравнение.</p>
    </div>

    <div id="compareTableWrapper">
      <!-- JS подставит таблицу -->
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
