<?php
// api/obtener_reservaciones.php
header('Content-Type: application/json');
require 'conexion.php';

if (isset($_GET['id_usuario'])) {
    $id_usuario = (int)$_GET['id_usuario'];
    
    // Buscamos todas las citas del usuario, ordenadas por la más reciente
    $sql = "SELECT * FROM reservaciones WHERE id_usuario = $id_usuario ORDER BY fecha DESC, hora DESC";
    $resultado = $conexion->query($sql);
    
    $reservaciones = [];
    if ($resultado->num_rows > 0) {
        while($fila = $resultado->fetch_assoc()) {
            $reservaciones[] = $fila;
        }
    }
    
    echo json_encode(["exito" => true, "datos" => $reservaciones]);
} else {
    echo json_encode(["exito" => false, "error" => "No se envió el ID del usuario"]);
}
$conexion->close();
?>