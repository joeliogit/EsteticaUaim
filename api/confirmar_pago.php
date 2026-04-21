<?php
// api/confirmar_pago.php
// Verifica el pago con Stripe y guarda el registro en la base de datos
header('Content-Type: application/json');
require 'conexion.php';
require 'stripe_config.php';

$datos = json_decode(file_get_contents("php://input"));

if (!isset($datos->payment_intent_id) || !isset($datos->id_reservacion) || !isset($datos->id_usuario)) {
    echo json_encode(["exito" => false, "error" => "Faltan datos para confirmar el pago"]);
    exit;
}

$payment_intent_id = $conexion->real_escape_string($datos->payment_intent_id);
$id_reservacion = (int)$datos->id_reservacion;
$id_usuario = (int)$datos->id_usuario;

// Consultar el estado del PaymentIntent en Stripe
$resultado = stripe_request("payment_intents/$payment_intent_id", [], 'GET');

if (isset($resultado['error'])) {
    echo json_encode([
        "exito" => false, 
        "error" => "No se pudo verificar el pago en Stripe"
    ]);
    exit;
}

$estatus_stripe = $resultado['status'] ?? 'unknown';

if ($estatus_stripe === 'succeeded') {
    // Extraer info de la tarjeta del PaymentIntent
    $monto = ($resultado['amount'] ?? 0) / 100; // Stripe guarda en centavos
    $ultimos4 = '';
    $marca_tarjeta = '';
    
    // Obtener datos de la tarjeta desde el PaymentMethod
    if (isset($resultado['latest_charge'])) {
        $charge = stripe_request("charges/" . $resultado['latest_charge'], [], 'GET');
        if (isset($charge['payment_method_details']['card'])) {
            $card = $charge['payment_method_details']['card'];
            $ultimos4 = $card['last4'] ?? '';
            $marca_tarjeta = $card['brand'] ?? '';
        }
    }
    
    // Guardar el pago en la base de datos
    $ultimos4_esc = $conexion->real_escape_string($ultimos4);
    $marca_esc = $conexion->real_escape_string($marca_tarjeta);
    
    $sql = "INSERT INTO pagos (id_reservacion, id_usuario, monto, moneda, stripe_payment_id, ultimos4, marca_tarjeta, estatus_pago)
            VALUES ($id_reservacion, $id_usuario, $monto, 'mxn', '$payment_intent_id', '$ultimos4_esc', '$marca_esc', 'exitoso')";
    
    $conexion->query($sql);
    
    // Actualizar estatus de la reservación
    $conexion->query("UPDATE reservaciones SET estatus = 'pagada' WHERE id_reservacion = $id_reservacion");
    
    echo json_encode([
        "exito"          => true,
        "monto"          => $monto,
        "ultimos4"       => $ultimos4,
        "marca_tarjeta"  => $marca_tarjeta,
        "estatus"        => "pagada"
    ]);
} else {
    // El pago no fue exitoso
    echo json_encode([
        "exito"   => false,
        "error"   => "El pago no fue completado. Estado: $estatus_stripe"
    ]);
}

$conexion->close();
?>
