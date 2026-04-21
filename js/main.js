document.addEventListener('DOMContentLoaded', () => {

    // ====================================================================
    // 0. CONTROL GLOBAL DE PERFIL Y SESIÓN
    // ====================================================================
    const sesionActiva = localStorage.getItem('sesionActiva');
    if (sesionActiva === 'true') {
        const zonaPerfil = document.getElementById('zona-perfil');
        if (zonaPerfil) {
            zonaPerfil.style.display = 'flex';
            document.getElementById('nombre-perfil').textContent = localStorage.getItem('usuarioNombre');
            document.getElementById('foto-perfil').src = localStorage.getItem('usuarioFoto');
        }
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
    // 0.1 MENÚ HAMBURGUESA (RESPONSIVE)
    // ====================================================================
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const navLinks = document.getElementById('nav-links');

    if (hamburgerBtn && navLinks) {
        hamburgerBtn.addEventListener('click', () => {
            hamburgerBtn.classList.toggle('active');
            navLinks.classList.toggle('open');
        });

        // Cerrar menú al dar clic en un link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburgerBtn.classList.remove('active');
                navLinks.classList.remove('open');
            });
        });
    }

    // ====================================================================
    // 0.2 SCROLL REVEAL ANIMATIONS
    // ====================================================================
    const scrollElements = document.querySelectorAll('.scroll-reveal');
    if (scrollElements.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

        scrollElements.forEach(el => observer.observe(el));
    }

    // ====================================================================
    // 0.3 CONTADORES ANIMADOS (HERO STATS)
    // ====================================================================
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    if (statNumbers.length > 0) {
        const animateCounter = (el) => {
            const target = parseInt(el.dataset.target);
            const duration = 2000;
            const step = target / (duration / 16);
            let current = 0;

            const timer = setInterval(() => {
                current += step;
                if (current >= target) {
                    el.textContent = '+' + target;
                    clearInterval(timer);
                } else {
                    el.textContent = '+' + Math.floor(current);
                }
            }, 16);
        };

        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        statNumbers.forEach(el => statsObserver.observe(el));
    }

    // ====================================================================
    // 1. CARGAR HISTORIAL EN "MIS RESERVACIONES"
    // ====================================================================
    if (window.location.pathname.includes('mis_reservaciones.html')) {
        const idUsuario = localStorage.getItem('id_usuario_db');
        const contenedor = document.getElementById('contenedor-reservaciones');

        if (!idUsuario) {
            window.location.href = 'login.html';
        } else {
            fetch(`api/obtener_reservaciones.php?id_usuario=${idUsuario}`)
            .then(res => res.json())
            .then(data => {
                if (data.exito && data.datos.length > 0) {
                    contenedor.innerHTML = '';
                    
                    data.datos.forEach(cita => {
                        // Mapeo de estatus a clases CSS
                        let statusClass = 'status-pendiente';
                        let statusText = 'Pendiente de pago';
                        
                        switch(cita.estatus) {
                            case 'pagada':
                                statusClass = 'status-pagada';
                                statusText = 'Pagada ✓';
                                break;
                            case 'completada':
                                statusClass = 'status-completada';
                                statusText = 'Completada';
                                break;
                            case 'cancelada':
                                statusClass = 'status-cancelada';
                                statusText = 'Cancelada';
                                break;
                            default:
                                statusClass = 'status-pendiente';
                                statusText = 'Pendiente de pago';
                        }

                        const precioTotal = parseFloat(cita.precio_total) || 0;
                        const anticipo = parseFloat(cita.anticipo) || 0;

                        contenedor.innerHTML += `
                            <div class="cita-card">
                                <div class="cita-info">
                                    <h3>${cita.servicio}</h3>
                                    <p><strong>Especialista:</strong> ${cita.estilista}</p>
                                    <p><strong>Fecha:</strong> ${cita.fecha} a las ${cita.hora}</p>
                                    ${precioTotal > 0 ? `<p class="cita-price">$${precioTotal.toFixed(2)} MXN <small style="font-size: 0.75rem; color: #999; font-weight: 400;">(anticipo: $${anticipo.toFixed(2)})</small></p>` : ''}
                                </div>
                                <div class="cita-status">
                                    <span class="status-badge ${statusClass}">${statusText}</span>
                                </div>
                            </div>
                        `;
                    });
                } else {
                    contenedor.innerHTML = `
                        <div class="empty-state">
                            <div class="icon">📅</div>
                            <h3>Sin reservaciones aún</h3>
                            <p>Cuando agendes tu primera cita, aparecerá aquí.</p>
                            <a href="reservaciones.html" class="btn-primary" style="margin-top: 20px;">Agendar mi primera cita</a>
                        </div>
                    `;
                }
            })
            .catch(error => console.error('Error al cargar historial:', error));
        }
    }
    
    // ====================================================================
    // 2. RESTRICCIÓN DE ACCESO (Protección de rutas)
    // ====================================================================
    if (window.location.pathname.includes('reservaciones.html')) {
        const sesionIniciada = localStorage.getItem('sesionActiva');
        if (!sesionIniciada) {
            alert('Por favor, inicia sesión para poder agendar tu cita.');
            window.location.href = 'login.html';
        }
    }

    // ====================================================================
    // 3. CONFIGURACIÓN DEL CALENDARIO
    // ====================================================================
    const fechaInput = document.getElementById('fecha-cita');
    if (fechaInput) {
        const hoy = new Date().toISOString().split('T')[0];
        fechaInput.setAttribute('min', hoy);
    }

    // ====================================================================
    // 4. SISTEMA DE RESERVACIONES CON PRECIOS
    // ====================================================================
    const selectServicio = document.getElementById('select-servicio');
    const selectEstilista = document.getElementById('select-estilista');

    if (selectServicio && selectEstilista) {
        const especialistas = {
            'unas': ['Sofía Castro (Nail artist)', 'Ana Valdez (Manicura rusa)'],
            'cabello': ['Elena Ruiz (Master colorista)', 'Karla Luna (Keratinas)'],
            'spa': ['Diana Mora (Lashista & cejas)']
        };

        // Elementos de precio
        const pricePreview = document.getElementById('price-preview');
        const previewServicioNombre = document.getElementById('preview-servicio-nombre');
        const previewPrecioTotal = document.getElementById('preview-precio-total');
        const previewAnticipo = document.getElementById('preview-anticipo');

        selectServicio.addEventListener('change', (e) => {
            const selectedOption = e.target.options[e.target.selectedIndex];
            const categoria = e.target.value;
            selectEstilista.innerHTML = '';

            if (categoria) {
                selectEstilista.disabled = false;
                especialistas[categoria].forEach(estilista => {
                    const option = document.createElement('option');
                    option.value = estilista;
                    option.textContent = estilista;
                    selectEstilista.appendChild(option);
                });

                // Mostrar preview de precio
                const precio = parseFloat(selectedOption.dataset.precio) || 0;
                const servicioNombre = selectedOption.dataset.servicio || selectedOption.text;
                const anticipo = precio * 0.5;

                if (pricePreview) {
                    pricePreview.classList.add('visible');
                    previewServicioNombre.textContent = servicioNombre;
                    previewPrecioTotal.textContent = '$' + precio.toFixed(2) + ' MXN';
                    previewAnticipo.textContent = '$' + anticipo.toFixed(2) + ' MXN';
                }
            } else {
                selectEstilista.disabled = true;
                selectEstilista.innerHTML = '<option value="">Primero elige un servicio...</option>';
                if (pricePreview) pricePreview.classList.remove('visible');
            }
        });

        // ====================================================================
        // 5. GUARDAR RESERVACIÓN CON PRECIO
        // ====================================================================
        const formReservacion = document.getElementById('form-reservacion');
        formReservacion.addEventListener('submit', (e) => {
            e.preventDefault();

            const idUsuario = localStorage.getItem('id_usuario_db'); 
            
            if (!idUsuario) {
                alert("Por favor, inicia sesión nuevamente para agendar.");
                window.location.href = 'login.html';
                return;
            }

            // Datos del servicio seleccionado
            const selectedOption = selectServicio.options[selectServicio.selectedIndex];
            const servicioNombre = selectedOption.dataset.servicio || selectedOption.text;
            const precio = parseFloat(selectedOption.dataset.precio) || 0;
            const estilistaTexto = selectEstilista.value;
            const fecha = document.getElementById('fecha-cita').value;
            const hora = document.getElementById('hora-cita').value;

            // Validar
            if (!fecha || !hora) {
                alert('Por favor, selecciona fecha y hora.');
                return;
            }

            const btnSubmit = formReservacion.querySelector('button[type="submit"]');
            btnSubmit.disabled = true;
            btnSubmit.textContent = "Verificando disponibilidad...";

            // Enviar al backend con precio
            fetch('api/guardar_reservacion.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_usuario: idUsuario,
                    servicio: servicioNombre,
                    estilista: estilistaTexto,
                    fecha: fecha,
                    hora: hora,
                    precio: precio
                })
            })
            .then(respuesta => respuesta.json())
            .then(data => {
                if (data.exito) {
                    // Guardar datos para la pantalla de pagos
                    localStorage.setItem('servicioSeleccionado', servicioNombre);
                    localStorage.setItem('estilistaSeleccionada', estilistaTexto);
                    localStorage.setItem('precioServicio', precio.toString());
                    localStorage.setItem('id_reservacion', data.id_reservacion);

                    window.location.href = 'pagos.html';
                } else {
                    alert(data.error); 
                    btnSubmit.disabled = false;
                    btnSubmit.textContent = "Continuar al pago →";
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert("Hubo un problema al conectar con el servidor.");
                btnSubmit.disabled = false;
                btnSubmit.textContent = "Continuar al pago →";
            });
        });
    }

    // ====================================================================
    // 6. LÓGICA DE PAGO (Resumen - Stripe se maneja en pagos.html inline)
    // ====================================================================
    const formPago = document.getElementById('form-pago');
    const modalExito = document.getElementById('modal-exito');

    if (formPago && modalExito) {
        // Cargar el resumen desde localStorage
        const resumenServicio = document.getElementById('resumen-servicio');
        const resumenEstilista = document.getElementById('resumen-estilista');
        
        if (resumenServicio) resumenServicio.textContent = localStorage.getItem('servicioSeleccionado') || 'Servicio en salón';
        if (resumenEstilista) resumenEstilista.textContent = localStorage.getItem('estilistaSeleccionada') || 'Especialista asignada';
    }

});