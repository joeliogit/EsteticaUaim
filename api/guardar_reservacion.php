<?php
// api/guardar_reservacion.php
// Guarda una reservación con precio y anticipo del 50%
header('Content-Type: application/json');
require 'conexion.php';

$datos = json_decode(file_get_contents("php://input"));

if (isset($datos->id_usuario) && isset($datos->servicio) && isset($datos->estilista) && isset($datos->fecha) && isset($datos->hora) && isset($datos->precio)) {
    
    // Limpiar datos
    $id_usuario = (int)$datos->id_usuario;
    $servicio = $conexion->real_escape_string($datos->servicio);
    $estilista = $conexion->real_escape_string($datos->estilista);
    $fecha = $conexion->real_escape_string($datos->fecha);
    $hora = $conexion->real_escape_string($datos->hora);
    $precio_total = (float)$datos->precio;
    $anticipo = round($precio_total * 0.5, 2); // 50% de anticipo

    // VALIDACIÓN: Verificar que la estilista esté libre en ese horario
    $check_disponibilidad = "SELECT id_reservacion FROM reservaciones 
                             WHERE estilista = '$estilista' AND fecha = '$fecha' AND hora = '$hora' AND estatus != 'cancelada'";
    $resultado_check = $conexion->query($check_disponibilidad);

    if ($resultado_check->num_rows > 0) {
        echo json_encode(["exito" => false, "error" => "La especialista ya tiene una cita agendada en ese horario. Por favor, elige otro."]);
        exit;
    }

    // Insertar la reservación con precio y anticipo
    $sql = "INSERT INTO reservaciones (id_usuario, servicio, estilista, fecha, hora, precio_total, anticipo, estatus) 
            VALUES ($id_usuario, '$servicio', '$estilista', '$fecha', '$hora', $precio_total, $anticipo, 'pendiente_pago')";

    if ($conexion->query($sql) === TRUE) {
        echo json_encode([
            "exito"          => true, 
            "id_reservacion" => $conexion->insert_id,
            "precio_total"   => $precio_total,
            "anticipo"       => $anticipo
        ]);
    } else {
        echo json_encode(["exito" => false, "error" => "Error al guardar en base de datos: " . $conexion->error]);
    }
} else {
    echo json_encode(["exito" => false, "error" => "Faltan datos en el formulario."]);
}

$conexion->close();
?>