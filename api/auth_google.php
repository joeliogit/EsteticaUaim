<?php
// api/auth_google.php
// Autenticación con Google — Validación de token JWT en el servidor
header('Content-Type: application/json');
require 'conexion.php';

$datos = json_decode(file_get_contents("php://input"));

// El frontend ahora envía el token JWT completo para validación segura
if (isset($datos->credential)) {
    $token = $datos->credential;
    
    // Validar el token con la API de Google usando cURL
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, "https://oauth2.googleapis.com/tokeninfo?id_token=" . urlencode($token));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($http_code !== 200) {
        echo json_encode(["exito" => false, "error" => "Token de Google inválido"]);
        exit;
    }
    
    $datosGoogle = json_decode($response, true);
    
    // Verificar que el token pertenezca a nuestro Client ID
    $client_id_esperado = "430060962902-n7mf4gvnchnt4tlfrobr212sn7u5vhdr.apps.googleusercontent.com";
    if (($datosGoogle['aud'] ?? '') !== $client_id_esperado) {
        echo json_encode(["exito" => false, "error" => "Token no pertenece a esta aplicación"]);
        exit;
    }
    
    // Extraer datos del usuario verificados por Google
    $email = $conexion->real_escape_string($datosGoogle['email']);
    $nombre = $conexion->real_escape_string($datosGoogle['name'] ?? '');
    $foto = $conexion->real_escape_string($datosGoogle['picture'] ?? '');
    $google_id = $conexion->real_escape_string($datosGoogle['sub'] ?? '');
    
    // Verificar si el usuario ya existe
    $consulta = "SELECT id_usuario, rol FROM usuarios WHERE email = '$email'";
    $resultado = $conexion->query($consulta);

    if ($resultado->num_rows > 0) {
        // Usuario existente — actualizar foto y google_id
        $fila = $resultado->fetch_assoc();
        $id_usuario = $fila['id_usuario'];
        $rol = $fila['rol'];
        
        $conexion->query("UPDATE usuarios SET foto_perfil = '$foto', google_id = '$google_id' WHERE id_usuario = $id_usuario");
    } else {
        // Usuario nuevo — registrar
        $insertar = "INSERT INTO usuarios (nombre_completo, email, foto_perfil, google_id, rol) 
                     VALUES ('$nombre', '$email', '$foto', '$google_id', 'cliente')";
        if ($conexion->query($insertar) === TRUE) {
            $id_usuario = $conexion->insert_id;
            $rol = 'cliente';
        } else {
            echo json_encode(["exito" => false, "error" => "Error al registrar usuario"]);
            exit;
        }
    }

    // Retornar datos al frontend
    echo json_encode([
        "exito"      => true,
        "id_usuario" => $id_usuario,
        "nombre"     => $datosGoogle['name'] ?? '',
        "email"      => $datosGoogle['email'] ?? '',
        "foto"       => $datosGoogle['picture'] ?? '',
        "rol"        => $rol
    ]);
    
} else {
    echo json_encode(["exito" => false, "error" => "No se recibió el token de Google"]);
}

$conexion->close();
?>