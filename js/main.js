document.addEventListener('DOMContentLoaded', () => {
    // ====================================================================
    // 0. CONTROL GLOBAL DE PERFIL Y SESIÓN (Foto en el Header)
    // ====================================================================
    const sesionActiva = localStorage.getItem('sesionActiva');
    if (sesionActiva === 'true') {
        // Mostrar datos de Google
        const zonaPerfil = document.getElementById('zona-perfil');
        if (zonaPerfil) {
            zonaPerfil.style.display = 'flex';
            document.getElementById('nombre-perfil').textContent = localStorage.getItem('usuarioNombre');
            document.getElementById('foto-perfil').src = localStorage.getItem('usuarioFoto');
        }
        // Cambiar botones del menú
        const navLogin = document.getElementById('nav-login');
        const navMisCitas = document.getElementById('nav-mis-citas');
        if (navLogin) navLogin.style.display = 'none';
        if (navMisCitas) navMisCitas.style.display = 'block';
    }

    // Función global para Cerrar Sesión
    window.cerrarSesion = function() {
        localStorage.clear();
        window.location.href = 'index.html';
    };

    // ====================================================================
    // 0.1 CARGAR HISTORIAL EN "MIS RESERVACIONES"
    // ====================================================================
    if (window.location.pathname.includes('mis_reservaciones.html')) {
        const idUsuario = localStorage.getItem('id_usuario_db');
        const contenedor = document.getElementById('contenedor-reservaciones');

        if (!idUsuario) {
            window.location.href = 'login.html'; // Proteger ruta
        } else {
            // Consultar a la base de datos
            fetch(`api/obtener_reservaciones.php?id_usuario=${idUsuario}`)
            .then(res => res.json())
            .then(data => {
                if (data.exito && data.datos.length > 0) {
                    contenedor.innerHTML = ''; // Limpiar mensaje de carga
                    
                    data.datos.forEach(cita => {
                        // Limpiar el texto del estatus
                        let estatusFormat = cita.estatus.replace('_', ' ').toUpperCase();
                        let colorEstatus = cita.estatus === 'pendiente_pago' ? '#f59e0b' : '#10b981'; // Naranja o Verde

                        // Crear tarjeta por cada cita
                        contenedor.innerHTML += `
                            <div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border-left: 5px solid ${colorEstatus}; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
                                <div>
                                    <h3 style="color: var(--pink-900); margin-bottom: 5px; font-family: 'Poppins', sans-serif;">${cita.servicio}</h3>
                                    <p style="margin: 2px 0;"><strong>Especialista:</strong> ${cita.estilista}</p>
                                    <p style="margin: 2px 0;"><strong>Fecha:</strong> ${cita.fecha} a las ${cita.hora}</p>
                                </div>
                                <div style="text-align: right;">
                                    <span style="display: inline-block; padding: 5px 15px; border-radius: 20px; font-size: 0.85rem; font-weight: bold; background: #f3f4f6; color: ${colorEstatus}; border: 1px solid ${colorEstatus};">
                                        Estatus: ${estatusFormat}
                                    </span>
                                </div>
                            </div>
                        `;
                    });
                } else {
                    contenedor.innerHTML = '<p style="text-align: center; color: #666; font-size: 1.1rem;">Aún no tienes reservaciones registradas.</p>';
                }
            })
            .catch(error => console.error('Error al cargar historial:', error));
        }
    }
    
    // ====================================================================
    // 1. RESTRICCIÓN DE ACCESO (Protección de rutas)
    // ====================================================================
    // Si el usuario intenta entrar a reservaciones sin sesión, lo regresamos al login.
    if (window.location.pathname.includes('reservaciones.html')) {
        const sesionIniciada = localStorage.getItem('sesionActiva');
        if (!sesionIniciada) {
            alert('Por favor, inicia sesión para poder agendar tu cita.');
            window.location.href = 'login.html';
        }
    }

    // ====================================================================
    // 2. CONFIGURACIÓN DEL CALENDARIO (Evitar fechas en el pasado)
    // ====================================================================
    const fechaInput = document.getElementById('fecha-cita');
    if (fechaInput) {
        // Obtenemos la fecha de hoy en formato YYYY-MM-DD
        const hoy = new Date().toISOString().split('T')[0];
        fechaInput.setAttribute('min', hoy);
    }

    // ====================================================================
    // 3. FILTRADO DINÁMICO DE ESTILISTAS (Dependiendo del servicio)
    // ====================================================================
    const selectServicio = document.getElementById('select-servicio');
    const selectEstilista = document.getElementById('select-estilista');

    if (selectServicio && selectEstilista) {
        const especialistas = {
            'unas': ['Sofía Castro (Nail artist)', 'Ana Valdez (Manicura rusa)'],
            'cabello': ['Elena Ruiz (Master colorista)', 'Karla Luna (Keratinas)'],
            'spa': ['Diana Mora (Lashista & cejas)']
        };

        // Escuchamos cuando el usuario cambie el tipo de servicio
        selectServicio.addEventListener('change', (e) => {
            const servicioElegido = e.target.value;
            selectEstilista.innerHTML = ''; // Limpiar opciones anteriores

            if (servicioElegido) {
                selectEstilista.disabled = false;
                // Llenamos el select con las estilistas correspondientes
                especialistas[servicioElegido].forEach(estilista => {
                    const option = document.createElement('option');
                    option.value = estilista;
                    option.textContent = estilista;
                    selectEstilista.appendChild(option);
                });
            } else {
                selectEstilista.disabled = true;
                selectEstilista.innerHTML = '<option value="">Primero elige un servicio...</option>';
            }
        });

        // ====================================================================
        // 4. GUARDAR RESERVACIÓN EN LA BASE DE DATOS (XAMPP / MySQL)
        // ====================================================================
        const formReservacion = document.getElementById('form-reservacion');
        formReservacion.addEventListener('submit', (e) => {
            e.preventDefault();

            // 4.1 Obtener el ID del usuario que guardamos en el login
            const idUsuario = localStorage.getItem('id_usuario_db'); 
            
            if (!idUsuario) {
                alert("Por favor, inicia sesión nuevamente para agendar.");
                window.location.href = 'login.html';
                return;
            }

            // 4.2 Recolectar los datos seleccionados en el formulario
            const servicioTexto = selectServicio.options[selectServicio.selectedIndex].text;
            const estilistaTexto = selectEstilista.value;
            const fecha = document.getElementById('fecha-cita').value;
            const hora = document.getElementById('hora-cita').value;

            // Cambiar el texto del botón temporalmente
            const btnSubmit = formReservacion.querySelector('button[type="submit"]');
            btnSubmit.disabled = true;
            btnSubmit.textContent = "Verificando disponibilidad...";

            // 4.3 Enviar los datos al backend (PHP)
            fetch('api/guardar_reservacion.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_usuario: idUsuario,
                    servicio: servicioTexto,
                    estilista: estilistaTexto,
                    fecha: fecha,
                    hora: hora
                })
            })
            .then(respuesta => respuesta.json())
            .then(data => {
                if (data.exito) {
                    // Si se guardó bien en MySQL, guardamos datos temporales para el ticket de pago
                    localStorage.setItem('servicioSeleccionado', servicioTexto);
                    localStorage.setItem('estilistaSeleccionada', estilistaTexto);
                    localStorage.setItem('id_reservacion', data.id_reservacion); // Clave para enlazar el pago

                    // Brincamos a la pantalla de pagos
                    window.location.href = 'pagos.html';
                } else {
                    // Si el horario ya estaba ocupado, mostramos el error
                    alert(data.error); 
                    btnSubmit.disabled = false;
                    btnSubmit.textContent = "Continuar al pago";
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert("Hubo un problema al conectar con el servidor de la base de datos.");
                btnSubmit.disabled = false;
                btnSubmit.textContent = "Continuar al pago";
            });
        });
    }

    // ====================================================================
    // 5. LÓGICA DE LA PANTALLA DE PAGOS Y TICKET DE ÉXITO
    // ====================================================================
    const formPago = document.getElementById('form-pago');
    const modalExito = document.getElementById('modal-exito');

    if (formPago && modalExito) {
        // Cargar los datos del resumen desde localStorage
        document.getElementById('resumen-servicio').textContent = localStorage.getItem('servicioSeleccionado') || 'Servicio en salón';
        document.getElementById('resumen-estilista').textContent = localStorage.getItem('estilistaSeleccionada') || 'Especialista asignada';

        // Por ahora solo muestra el modal al "enviar" el ticket
        // (Más adelante aquí pondremos otro fetch para subir la imagen a PHP)
        formPago.addEventListener('submit', (e) => {
            e.preventDefault(); 
            modalExito.style.display = 'flex'; // Muestra la pestaña emergente de éxito
        });
    }
});