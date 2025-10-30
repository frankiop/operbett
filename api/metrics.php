<?php
require __DIR__ . '/_bootstrap.php';

function param(string $k, $default=null){ return $_GET[$k] ?? $_POST[$k] ?? $default; }

$days = max(1, (int) param('days', 30));
$to   = new DateTime(param('to', 'now'));
$from = (clone $to)->modify('-'.$days.' days');

$res = [
  'ok' => true,
  'range' => [ 'from' => $from->format('Y-m-d'), 'to' => $to->format('Y-m-d') ],
  'totals' => [ 'users' => 0, 'sales' => 0, 'amount' => 0.0 ],
  'sales_by_type' => [],
  'daily_sales' => [],
];

try {
  $dbName = $pdo->query('select database() as db')->fetch()['db'] ?? '';

  $hasUsers = $pdo->prepare("SELECT COUNT(*) c FROM information_schema.tables WHERE table_schema = ? AND table_name = 'users'");
  $hasUsers->execute([$dbName]);
  if ((int)$hasUsers->fetch()['c'] > 0) {
    $q = $pdo->query('SELECT COUNT(*) as c FROM users');
    $res['totals']['users'] = (int)($q->fetch()['c'] ?? 0);
  }

  $salesTable = null;
  foreach (['sales','ventas'] as $t) {
    $st = $pdo->prepare('SELECT COUNT(*) c FROM information_schema.tables WHERE table_schema = ? AND table_name = ?');
    $st->execute([$dbName, $t]);
    if ((int)$st->fetch()['c'] > 0) { $salesTable = $t; break; }
  }

  if ($salesTable) {
    $dtCol = 'created_at';
    $cols = $pdo->query("SHOW COLUMNS FROM `$salesTable`")->fetchAll();
    $colNames = array_map(fn($r)=>$r['Field'], $cols);
    if (in_array('date', $colNames)) $dtCol = 'date';
    elseif (in_array('fecha', $colNames)) $dtCol = 'fecha';

    $amountCol = in_array('amount',$colNames) ? 'amount' : (in_array('monto',$colNames) ? 'monto' : null);
    $typeCol   = in_array('type',$colNames) ? 'type'   : (in_array('tipo',$colNames)  ? 'tipo'  : null);

    $stmt = $pdo->prepare("SELECT COUNT(*) c, COALESCE(SUM(".($amountCol?:'0')."),0) s FROM `$salesTable` WHERE `$dtCol` BETWEEN ? AND ?");
    $stmt->execute([$from->format('Y-m-d 00:00:00'), $to->format('Y-m-d 23:59:59')]);
    $row = $stmt->fetch();
    $res['totals']['sales']  = (int)($row['c'] ?? 0);
    $res['totals']['amount'] = (float)($row['s'] ?? 0);

    if ($typeCol) {
      $stmt = $pdo->prepare("SELECT `$typeCol` as t, COUNT(*) as c FROM `$salesTable` WHERE `$dtCol` BETWEEN ? AND ? GROUP BY `$typeCol` ORDER BY c DESC LIMIT 12");
      $stmt->execute([$from->format('Y-m-d 00:00:00'), $to->format('Y-m-d 23:59:59')]);
      $res['sales_by_type'] = $stmt->fetchAll();
    }

    $stmt = $pdo->prepare("SELECT DATE(`$dtCol`) d, COUNT(*) c FROM `$salesTable` WHERE `$dtCol` BETWEEN ? AND ? GROUP BY DATE(`$dtCol`) ORDER BY d");
    $stmt->execute([$from->format('Y-m-d 00:00:00'), $to->format('Y-m-d 23:59:59')]);
    $res['daily_sales'] = $stmt->fetchAll();
  }
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
  exit;
}

echo json_encode($res, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
?>

