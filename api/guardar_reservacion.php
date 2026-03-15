<?php
// api/guardar_reservacion.php
header('Content-Type: application/json');
require 'conexion.php'; // Tu archivo de conexión a XAMPP

// Recibimos los datos que manda el JavaScript
$datos = json_decode(file_get_contents("php://input"));

if (isset($datos->id_usuario) && isset($datos->servicio) && isset($datos->estilista) && isset($datos->fecha) && isset($datos->hora)) {
    
    // Limpiamos los datos por seguridad
    $id_usuario = (int)$datos->id_usuario;
    $servicio = $conexion->real_escape_string($datos->servicio);
    $estilista = $conexion->real_escape_string($datos->estilista);
    $fecha = $conexion->real_escape_string($datos->fecha);
    $hora = $conexion->real_escape_string($datos->hora);

    // VALIDACIÓN: Verificar que la estilista esté libre en ese horario
    $check_disponibilidad = "SELECT id_reservacion FROM reservaciones 
                             WHERE estilista = '$estilista' AND fecha = '$fecha' AND hora = '$hora' AND estatus != 'cancelada'";
    $resultado_check = $conexion->query($check_disponibilidad);

    if ($resultado_check->num_rows > 0) {
        // Si ya hay un registro, rechazamos la petición
        echo json_encode(["exito" => false, "error" => "La especialista ya tiene una cita agendada en ese horario. Por favor, elige otro."]);
        exit;
    }

    // Si está libre, insertamos la cita en la base de datos
    $sql = "INSERT INTO reservaciones (id_usuario, servicio, estilista, fecha, hora, estatus) 
            VALUES ($id_usuario, '$servicio', '$estilista', '$fecha', '$hora', 'pendiente_pago')";

    if ($conexion->query($sql) === TRUE) {
        // Devolvemos el ID de esta reservación para usarlo en la pestaña de pagos
        echo json_encode(["exito" => true, "id_reservacion" => $conexion->insert_id]);
    } else {
        echo json_encode(["exito" => false, "error" => "Error al guardar en base de datos: " . $conexion->error]);
    }
} else {
    echo json_encode(["exito" => false, "error" => "Faltan datos en el formulario."]);
}

$conexion->close();
?>