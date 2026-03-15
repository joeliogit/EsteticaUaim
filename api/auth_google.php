<?php
// api/auth_google.php
header('Content-Type: application/json');
require 'conexion.php';

// Recibir los datos enviados desde JavaScript (fetch)
$datos = json_decode(file_get_contents("php://input"));

if (isset($datos->email) && isset($datos->nombre)) {
    $email = $conexion->real_escape_string($datos->email);
    $nombre = $conexion->real_escape_string($datos->nombre);
    $foto = $conexion->real_escape_string($datos->foto);

    // 1. Verificar si el usuario ya existe
    $consulta = "SELECT id_usuario, rol FROM usuarios WHERE email = '$email'";
    $resultado = $conexion->query($consulta);

    if ($resultado->num_rows > 0) {
        // El usuario ya existe, obtenemos su ID
        $fila = $resultado->fetch_assoc();
        $id_usuario = $fila['id_usuario'];
        $rol = $fila['rol'];
    } else {
        // 2. Es un usuario nuevo, lo registramos
        $insertar = "INSERT INTO usuarios (nombre_completo, email, foto_perfil) VALUES ('$nombre', '$email', '$foto')";
        if ($conexion->query($insertar) === TRUE) {
            $id_usuario = $conexion->insert_id;
            $rol = 'cliente';
        } else {
            echo json_encode(["exito" => false, "error" => "Error al registrar"]);
            exit;
        }
    }

    // Retornamos el ID al frontend para futuras operaciones (como agendar cita)
    echo json_encode(["exito" => true, "id_usuario" => $id_usuario, "rol" => $rol]);
} else {
    echo json_encode(["exito" => false, "error" => "Datos incompletos"]);
}
?>