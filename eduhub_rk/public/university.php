<?php
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($id <= 0) {
    header("Location: index.php");
    exit;
}
?>
<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Университет · EduHub RK</title>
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
      <a href="login.php">Админ</a>
    </nav>
  </div>
</header>

<section class="section">
  <div class="container" id="universityContainer"
       data-university-id="<?= htmlspecialchars($id, ENT_QUOTES, 'UTF-8') ?>">
    <p>Загрузка информации об университете...</p>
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
