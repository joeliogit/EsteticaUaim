<?php
// api/stripe_config.php
// Configuración centralizada de Stripe
// =====================================================
// MODO TEST: Estas llaves son de prueba (sandbox).
// Para producción, reemplázalas por tus llaves reales de stripe.com
// =====================================================

$stripe_config = [
    // Llave pública (va al frontend, en el HTML/JS)
    'publishable_key' => 'pk_test_TU_LLAVE_PUBLICA_AQUI',
    
    // Llave secreta (solo servidor, NUNCA exponerla al cliente)
    'secret_key'      => 'sk_test_TU_LLAVE_SECRETA_AQUI',
    
    // Moneda por defecto
    'currency'        => 'mxn',
    
    // Nombre del negocio (aparece en el recibo de Stripe)
    'business_name'   => 'Beauty Studio Los Mochis'
];

/**
 * Realiza una llamada a la API de Stripe usando cURL
 * 
 * @param string $endpoint  Ruta del API (ej: 'payment_intents')
 * @param array  $data      Datos a enviar (POST)
 * @param string $method    Método HTTP (POST, GET)
 * @return array            Respuesta decodificada de Stripe
 */
function stripe_request($endpoint, $data = [], $method = 'POST') {
    global $stripe_config;
    
    $url = "https://api.stripe.com/v1/" . $endpoint;
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_USERPWD, $stripe_config['secret_key'] . ':');
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/x-www-form-urlencoded'
    ]);
    
    if ($method === 'POST') {
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
    }
    
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    
    if ($error) {
        return ['error' => ['message' => 'Error de conexión con Stripe: ' . $error]];
    }
    
    return json_decode($response, true);
}
?>
