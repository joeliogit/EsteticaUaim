# 🌸 Beauty Studio Web & Booking System (V1.0)

Este es el sistema frontend y backend (lado del cliente) para un salón de belleza y spa de alta gama en Los Mochis. Permite a los usuarios explorar los servicios, conocer al personal, iniciar sesión de forma segura y gestionar sus reservaciones.

## Características Principales

* **Autenticación Segura:** Integración con **Google Sign-In** (OAuth 2.0) para un acceso rápido sin necesidad de recordar contraseñas.
* **Sistema de Reservaciones Dinámico:** Los usuarios seleccionan un servicio y el formulario filtra automáticamente a los especialistas capacitados para esa área. 
* **Validación de Disponibilidad:** El backend verifica que el especialista no tenga empalme de horarios antes de confirmar la cita.
* **Historial de Citas:** Los usuarios pueden ver todas sus reservaciones pasadas y futuras, junto con el estatus de su pago.
* **Diseño UI/UX Premium:** Interfaz minimalista y moderna con animaciones fluidas, efecto *glassmorphism* y diseño 100% responsivo (HTML/CSS puro, sin frameworks).

## Tecnologías Utilizadas

* **Frontend:** HTML5, CSS3 (Variables, Grid, Flexbox, Animaciones), JavaScript (Vanilla, Fetch API).
* **Backend:** PHP 8+ (API RESTful para comunicación con el frontend).
* **Base de Datos:** MySQL (Gestión estructurada de usuarios, citas, productos y pagos).
* **Autenticación:** Google Identity Services.
* **Entorno de Desarrollo Local:** XAMPP (Apache + MySQL).

## 📁 Estructura del Proyecto

```text
/estetica
│
├── index.html            # Landing page minimalista y premium
├── login.html            # Acceso de usuarios (Google Sign-In)
├── catalogo.html         # Tienda virtual de productos y accesorios
├── servicios.html        # Menú detallado de servicios y precios
├── reservaciones.html    # Motor de agendado (Protegido por sesión)
├── mis_reservaciones.html# Historial de citas del usuario
├── pagos.html            # Información SPEI y subida de comprobante
├── estilistas.html       # Perfiles y trayectoria del staff
│
├── /css
│   └── styles.css        # Hoja de estilos global e identidad visual
│
├── /js
│   └── main.js           # Lógica del cliente, manejo de UI y Fetch API
│
├── /api                  # Backend (Endpoints)
│   ├── conexion.php      # Conexión a MySQL (UTF-8 estricto)
│   ├── auth_google.php   # Registro/Login de usuarios en la DB
│   ├── guardar_reservacion.php # Validación y guardado de citas
│   └── obtener_reservaciones.php # Consulta del historial por usuario
│
└── /img                  # Recursos visuales (Fondos, staff, productos)
