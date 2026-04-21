<?php
// api/crear_pago.php
// Crea un PaymentIntent en Stripe para procesar el pago con tarjeta
header('Content-Type: application/json');
require 'conexion.php';
require 'stripe_config.php';

$datos = json_decode(file_get_contents("php://input"));

if (!isset($datos->id_reservacion) || !isset($datos->monto)) {
    echo json_encode(["exito" => false, "error" => "Faltan datos (id_reservacion, monto)"]);
    exit;
}

$id_reservacion = (int)$datos->id_reservacion;
$monto = (float)$datos->monto;

// Validar que el monto sea positivo
if ($monto <= 0) {
    echo json_encode(["exito" => false, "error" => "El monto debe ser mayor a 0"]);
    exit;
}

// Verificar que la reservación existe y está pendiente_pago
$check = $conexion->query("SELECT * FROM reservaciones WHERE id_reservacion = $id_reservacion AND estatus = 'pendiente_pago'");
if ($check->num_rows === 0) {
    echo json_encode(["exito" => false, "error" => "Reservación no encontrada o ya pagada"]);
    exit;
}

// Stripe trabaja con centavos, multiplicamos por 100
$monto_centavos = (int)($monto * 100);

// Crear PaymentIntent en Stripe
$resultado = stripe_request('payment_intents', [
    'amount'   => $monto_centavos,
    'currency' => $stripe_config['currency'],
    'metadata' => [
        'id_reservacion' => $id_reservacion,
        'negocio'        => $stripe_config['business_name']
    ],
    'description' => "Anticipo reservación #$id_reservacion - Beauty Studio"
]);

if (isset($resultado['error'])) {
    echo json_encode([
        "exito" => false, 
        "error" => "Error de Stripe: " . ($resultado['error']['message'] ?? 'Error desconocido')
    ]);
    exit;
}

// Devolver el client_secret al frontend para confirmar el pago
echo json_encode([
    "exito"         => true,
    "client_secret" => $resultado['client_secret'],
    "payment_id"    => $resultado['id']
]);

$conexion->close();
?>
