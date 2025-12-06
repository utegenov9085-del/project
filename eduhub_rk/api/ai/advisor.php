<?php
require_once __DIR__ . '/../config.php';

// Ожидаем JSON: 
// { "city": "...", "budget": 900000, "field": "IT", "want_dorm": true, "score_min": 85 }
$input = json_decode(file_get_contents('php://input'), true);

$city      = $input['city']      ?? '';
$budget    = $input['budget']    ?? null;
$field     = $input['field']     ?? '';
$wantDorm  = $input['want_dorm'] ?? false;
$scoreMin  = $input['score_min'] ?? null;

// Базовый запрос по университетам + полям программ
$sql = "
    SELECT 
        u.id, u.name, u.city, u.avg_tuition, u.has_dormitory,
        u.has_international_programs, u.avg_passing_score,
        u.ranking_national,
        GROUP_CONCAT(DISTINCT p.field SEPARATOR ', ') AS fields
    FROM universities u
    LEFT JOIN programs p ON p.university_id = u.id
    WHERE 1=1
";

$params = [];
$types  = '';

// Фильтр по городу
if ($city !== '') {
    $sql .= " AND u.city = ? ";
    $types .= 's';
    $params[] = $city;
}

// Фильтр по бюджету
if ($budget !== null && $budget !== '') {
    $sql .= " AND (u.avg_tuition IS NULL OR u.avg_tuition <= ?) ";
    $types .= 'i';
    $params[] = (int)$budget;
}

// Фильтр по направлению
if ($field !== '') {
    $sql .= " AND (p.field LIKE CONCAT('%', ?, '%')) ";
    $types .= 's';
    $params[] = $field;
}

$sql .= " GROUP BY u.id ";

$stmt = $conn->prepare($sql);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$result = $stmt->get_result();

$universities = [];
while ($row = $result->fetch_assoc()) {
    $universities[] = $row;
}

// Ничего не нашли
if (empty($universities)) {
    json_response([
        "status"  => "ok",
        "message" => "По указанным параметрам я не нашёл подходящих вариантов. Попробуйте расширить поиск: убрать ограничения по городу или бюджету, либо указать другое направление.",
        "recommendations" => [],
    ]);
}

// Рассчитываем score + reason для каждого вуза
$recommendations = [];

foreach ($universities as $u) {
    $score = 0;
    $reasons = [];

    // Базовый бонус
    $score += 10;

    // Город
    if ($city !== '') {
        if ($u['city'] === $city) {
            $score += 25;
            $reasons[] = "находится в выбранном вами городе ({$u['city']})";
        } else {
            $score += 5;
            $reasons[] = "расположен в другом городе ({$u['city']})";
        }
    }

    // Бюджет
    if ($budget !== null && $budget !== '') {
        if (!empty($u['avg_tuition']) && $u['avg_tuition'] <= $budget) {
            $score += 25;
            $reasons[] = "вписывается в указанный бюджет (≈ {$u['avg_tuition']} ₸ в год)";
        } elseif (!empty($u['avg_tuition'])) {
            $score += 5;
            $reasons[] = "стоимость выше заданного бюджета (≈ {$u['avg_tuition']} ₸), но может быть интересен при наличии гранта";
        }
    } elseif (!empty($u['avg_tuition'])) {
        $reasons[] = "примерная стоимость обучения — {$u['avg_tuition']} ₸ в год";
    }

    // Общежитие
    if ($wantDorm) {
        if ((int)$u['has_dormitory'] === 1) {
            $score += 15;
            $reasons[] = "есть общежитие";
        } else {
            $score -= 5;
            $reasons[] = "общежития нет (нужно будет искать жильё самостоятельно)";
        }
    } else {
        if ((int)$u['has_dormitory'] === 1) {
            $reasons[] = "предоставляет общежитие";
        }
    }

    // Балл
    if ($scoreMin !== null && $scoreMin !== '') {
        if (!empty($u['avg_passing_score'])) {
            if ((int)$scoreMin >= (int)$u['avg_passing_score']) {
                $score += 20;
                $reasons[] = "ваш балл близок или выше среднего проходного ({$u['avg_passing_score']}) — шансы поступления хорошие";
            } else {
                $score += 5;
                $reasons[] = "ваш балл ниже среднего проходного ({$u['avg_passing_score']}), но всё ещё можно рассматривать";
            }
        }
    }

    // Международные программы
    if ((int)$u['has_international_programs'] === 1) {
        $score += 10;
        $reasons[] = "есть международные программы и обмены";
    }

    // Направление
    if ($field !== '' && !empty($u['fields'])) {
        $score += 15;
        $reasons[] = "есть программы по направлению «{$field}» (например: {$u['fields']})";
    }

    // Национальный рейтинг
    if (!empty($u['ranking_national'])) {
        $rankBonus = max(0, 15 - (int)$u['ranking_national']);
        $score += $rankBonus;
        $reasons[] = "занимает неплохие позиции в национальных рейтингах";
    }

    $score = max(0, (int)round($score));

    $recommendations[] = [
        "id"                        => (int)$u['id'],
        "name"                      => $u['name'],
        "city"                      => $u['city'],
        "avg_tuition"               => $u['avg_tuition'],
        "has_dormitory"             => (int)$u['has_dormitory'],
        "has_international_programs"=> (int)$u['has_international_programs'],
        "avg_passing_score"         => $u['avg_passing_score'],
        "fields"                    => $u['fields'],
        "score"                     => $score,
        "reason"                    => implode("; ", $reasons),
    ];
}

// Сортируем по убыванию score и берём топ-5
usort($recommendations, function ($a, $b) {
    return $b['score'] <=> $a['score'];
});
$top = array_slice($recommendations, 0, 5);

// Формируем понятный текст с перечислением вузов
$message = "Я проанализировал вузы с учётом ваших параметров";

if ($city !== '') {
    $message .= " (город: {$city}";
    if ($budget !== null && $budget !== '') {
        $message .= ", бюджет: до {$budget} ₸";
    }
    $message .= ")";
} elseif ($budget !== null && $budget !== '') {
    $message .= " (бюджет: до {$budget} ₸)";
}

if ($field !== '') {
    $message .= " и интереса к направлению «{$field}»";
}

if ($scoreMin !== null && $scoreMin !== '') {
    $message .= " при ориентировочном балле {$scoreMin}";
}

$message .= ".\n\nНиже — несколько университетов, которые лучше всего подходят под ваш профиль:\n\n";

foreach ($top as $i => $u) {
    $message .= ($i + 1) . ". {$u['name']} ({$u['city']}) — рейтинг соответствия {$u['score']} пунктов";
    if (!empty($u['avg_tuition'])) {
        $message .= ", стоимость ≈ {$u['avg_tuition']} ₸ в год";
    }
    if (!empty($u['avg_passing_score'])) {
        $message .= ", ср. проходной балл {$u['avg_passing_score']}";
    }
    $message .= ".\n";
}

$message .= "\nВы можете открыть страницу вуза, чтобы посмотреть программы, условия поступления и 3D-тур, а также добавить его в сравнение.";

json_response([
    "status"          => "ok",
    "message"         => $message,
    "recommendations" => $top,
]);
