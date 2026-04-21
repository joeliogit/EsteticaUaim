<?php
// Script temporal para verificar la conexión a la base de datos
header('Content-Type: text/plain; charset=utf-8');
require 'api/conexion.php';

echo "=== VERIFICACIÓN DE BASE DE DATOS ===\n\n";
echo "✅ Conexión exitosa a la BD: Estetica\n\n";

// Contar registros en cada tabla
$tablas = ['usuarios', 'reservaciones', 'pagos', 'productos'];
foreach ($tablas as $tabla) {
    $r = $conexion->query("SELECT COUNT(*) as total FROM $tabla");
    $f = $r->fetch_assoc();
    echo "📋 Tabla '$tabla': {$f['total']} registros\n";
}

echo "\n--- Detalle de Productos ---\n";
$r = $conexion->query("SELECT id_producto, nombre, precio, categoria FROM productos");
while ($fila = $r->fetch_assoc()) {
    echo "  #{$fila['id_producto']} | {$fila['nombre']} | \${$fila['precio']} | {$fila['categoria']}\n";
}

echo "\n--- Detalle de Usuarios ---\n";
$r = $conexion->query("SELECT id_usuario, nombre_completo, email, rol FROM usuarios");
if ($r->num_rows === 0) {
    echo "  (vacía — se llenará al iniciar sesión con Google)\n";
} else {
    while ($fila = $r->fetch_assoc()) {
        echo "  #{$fila['id_usuario']} | {$fila['nombre_completo']} | {$fila['email']} | {$fila['rol']}\n";
    }
}

$conexion->close();
echo "\n✅ Todo funcionando correctamente!\n";
?>
