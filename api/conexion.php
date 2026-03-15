<?php
// api/conexion.php
$host = "localhost";
$usuario = "root"; 
$contrasena = "";  
$base_datos = "Estetica";

// Forzar que la conexión devuelva todo en UTF-8 puro
$conexion = new mysqli($host, $usuario, $contrasena, $base_datos);

if ($conexion->connect_error) {
    die(json_encode(["exito" => false, "error" => "Error de conexión: " . $conexion->connect_error]));
}

// Estas tres líneas son la clave para arreglar los acentos rotos de la base de datos
$conexion->set_charset("utf8mb4"); // utf8mb4 es el estándar moderno más seguro
$conexion->query("SET NAMES 'utf8mb4'");
$conexion->query("SET CHARACTER SET utf8mb4");

?>