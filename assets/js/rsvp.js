
document.addEventListener("DOMContentLoaded", () => {

    const URL_APPS_SCRIPT = "https://script.google.com/macros/s/AKfycby8LgNfYs1Dubd3SY3plDsiyWHoesxHtukmh2UoUz-Xw2p67KnSH3xESKzS7nQGbBZTFA/exec";
    const FECHA_LIMITE = new Date("2027-03-06T00:00:00-06:00");

    const btnAbrir = document.getElementById("btnRSVP");
    const modal = document.getElementById("rsvpModal");
    const cerrar = document.getElementById("cerrarRSVP");
    const resultado = document.getElementById("resultadoRSVP");

    let codigoActual = "";
    let invitadoActual = null;
    let pasesActuales = 0;
    let mesaActual = null;

    if (!btnAbrir || !modal || !cerrar || !resultado) {
        console.error("RSVP: faltan elementos requeridos en el HTML.");
        return;
    }

    function plazoAbierto() {
        return new Date() < FECHA_LIMITE;
    }

    function cerrarModal() {
        modal.classList.remove("active");
        codigoActual = "";
        invitadoActual = null;
        pasesActuales = 0;
        mesaActual = null;
        resultado.innerHTML = "";
    }

    function consultarServidor(params) {
        return new Promise((resolve, reject) => {
            const callback = "respuestaRSVP";
            const script = document.createElement("script");

            const timeout = setTimeout(() => {
                delete window[callback];
                script.remove();
                reject(new Error("Tiempo de espera agotado"));
            }, 15000);

            window[callback] = respuesta => {
                clearTimeout(timeout);
                delete window[callback];
                script.remove();
                resolve(respuesta);
            };

            script.onerror = () => {
                clearTimeout(timeout);
                delete window[callback];
                script.remove();
                reject(new Error("No se pudo conectar con Apps Script"));
            };

            params.callback = callback;

            script.src = URL_APPS_SCRIPT + "?" +
                new URLSearchParams(params).toString();

            document.body.appendChild(script);
        });
    }

    function mensajePlazo() {
        resultado.innerHTML = `
            <div class="resultado-card">
                <div class="rsvp-icon">💙</div>
                <h3>Confirmaciones cerradas</h3>
                <p>
                    El plazo para confirmar asistencia terminó el 5 de marzo.
                    Gracias por tu comprensión.
                </p>
                <button type="button" id="salirRSVP" class="btn btn-primary">
                    Salir
                </button>
            </div>
        `;

        document.getElementById("salirRSVP")
            .addEventListener("click", cerrarModal);
    }

    // ETAPA 1: BUSCAR FAMILIA POR APELLIDO EN GOOGLE SHEETS

    function mostrarApellidos() {
        resultado.innerHTML = `
            <div class="rsvp-etapa">
                <div class="rsvp-icon">💌</div>
                <h3>Confirma tu asistencia</h3>
                <p>Escribe tu apellido familiar para localizar tu invitación.</p>

                <input
                    id="apellidoInput"
                    type="text"
                    placeholder="Apellido familiar"
                    autocomplete="family-name">

                <button id="continuarApellido" class="btn btn-primary" type="button">
                    Continuar
                </button>

                <p id="mensajeRSVP" class="rsvp-mensaje"></p>
            </div>
        `;

        const input = document.getElementById("apellidoInput");
        const boton = document.getElementById("continuarApellido");

        input.focus();

        async function continuar() {
            const apellido = input.value.trim();

            if (!apellido) {
                document.getElementById("mensajeRSVP").textContent =
                    "Escribe el apellido familiar.";
                return;
            }

            boton.disabled = true;
            boton.textContent = "Buscando…";

            try {
                const respuesta = await consultarServidor({
                    accion: "buscar",
                    apellido: apellido
                });

                if (!respuesta || !respuesta.ok) {
                    document.getElementById("mensajeRSVP").textContent =
                        respuesta?.mensaje ||
                        "No encontramos la invitación. Verifica el apellido.";

                    boton.disabled = false;
                    boton.textContent = "Continuar";
                    return;
                }

                if (respuesta.familia) {
                    invitadoActual = respuesta.familia;
                } else if (respuesta.familias && respuesta.familias.length === 1) {
                    invitadoActual = respuesta.familias[0];
                } else {
                    document.getElementById("mensajeRSVP").textContent =
                        "No encontramos una invitación única con ese apellido. Verifica los datos.";
                    boton.disabled = false;
                    boton.textContent = "Continuar";
                    return;
                }
                
                mostrarCodigo();

            } catch (error) {
                console.error(error);

                document.getElementById("mensajeRSVP").textContent =
                    "No pudimos localizar tu invitación. Intenta nuevamente.";

                boton.disabled = false;
                boton.textContent = "Continuar";
            }
        }

        boton.addEventListener("click", continuar);

        input.addEventListener("keydown", e => {
            if (e.key === "Enter") continuar();
        });
    }

    // ETAPA 2: VALIDAR CÓDIGO PRIVADO

    function mostrarCodigo() {
        resultado.innerHTML = `
            <div class="rsvp-etapa">
                <div class="rsvp-icon">🔐</div>
                <h3>Código privado</h3>
                <p>Ingresa el código privado de tu invitación.</p>

                <input
                    id="codigoInput"
                    type="password"
                    placeholder="Código privado de invitación"
                    autocomplete="off">

                <button id="continuarCodigo" class="btn btn-primary" type="button">
                    Continuar
                </button>

                <button id="regresarApellido" class="rsvp-link" type="button">
                    Regresar
                </button>

                <p id="mensajeRSVP" class="rsvp-mensaje"></p>
            </div>
        `;

        const input = document.getElementById("codigoInput");
        const boton = document.getElementById("continuarCodigo");

        input.focus();

        async function validar() {
            const codigo = input.value.trim();

            if (!codigo) {
                document.getElementById("mensajeRSVP").textContent =
                    "Ingresa el código privado.";
                return;
            }

            boton.disabled = true;
            boton.textContent = "Validando…";

            try {
                const respuesta = await consultarServidor({
                    accion: "validar",
                    id: invitadoActual.id,
                    codigo: codigo
                });

                if (!respuesta || !respuesta.ok) {
                    document.getElementById("mensajeRSVP").textContent =
                        respuesta?.mensaje || "El código no es válido.";

                    boton.disabled = false;
                    boton.textContent = "Continuar";
                    return;
                }

                
                codigoActual = codigo;

                invitadoActual.nombre =
                    respuesta.familia || invitadoActual.nombre;

                pasesActuales = Number(respuesta.pasesAsignados);
                mesaActual = respuesta.mesa;

                /* =========================
                GUARDAR DATOS PARA MESA DE REGALOS
                ========================= */

                localStorage.setItem(
                    "invitadoId",
                    String(invitadoActual.id)
                );

                localStorage.setItem(
                    "codigoPrivado",
                    codigoActual
                );


                if (!Number.isInteger(pasesActuales) || pasesActuales < 1) {
                    document.getElementById("mensajeRSVP").textContent =
                        "No pudimos cargar los lugares asignados. Contáctanos.";

                    boton.disabled = false;
                    boton.textContent = "Continuar";
                    return;
                }

                if (
                    String(respuesta.estado || "").trim().toLowerCase() === "confirmado" ||
                    Number(respuesta.pasesConfirmados) > 0
                ) {
                    mostrarYaConfirmado(
                        Number(respuesta.pasesConfirmados) || 0,
                        mesaActual
                    );
                    return;
                }

                if (respuesta.confirmacionesAbiertas === false || !plazoAbierto()) {
                    mensajePlazo();
                    return;
                }

                mostrarInvitacion();

            } catch (error) {
                console.error(error);

                document.getElementById("mensajeRSVP").textContent =
                    "No pudimos validar la invitación. Intenta nuevamente.";

                boton.disabled = false;
                boton.textContent = "Continuar";
            }
        }

        boton.addEventListener("click", validar);

        input.addEventListener("keydown", e => {
            if (e.key === "Enter") validar();
        });

        document.getElementById("regresarApellido")
            .addEventListener("click", mostrarApellidos);
    }

    // ETAPA 3: INVITACIÓN

    function mostrarInvitacion() {
        resultado.innerHTML = `
            <div class="resultado-card">
                <h4>¡Hola, Fam. ${invitadoActual.nombre}!</h4>

                <p>
                    Su invitación contempla
                    <strong>${pasesActuales}</strong>
                    ${pasesActuales === 1 ? "lugar" : "lugares"}
                    para este día tan especial.
                </p>

                <p class="rsvp-pregunta">
                    ¿Desean confirmar su asistencia?
                </p>

                <div class="rsvp-opciones">
                    <button type="button" id="confirmarTodos" class="btn btn-primary">
                        Sí, asistiremos todos
                    </button>

                    <button type="button" id="seremosMenos" class="btn btn-secondary">
                        No, seremos menos
                    </button>
                </div>
            </div>
        `;

        document.getElementById("confirmarTodos")
            .addEventListener("click", e => {
                registrar(pasesActuales, e.currentTarget);
            });

        document.getElementById("seremosMenos")
            .addEventListener("click", mostrarCantidad);
    }

    // ETAPA 4: SELECCIONAR CANTIDAD

    function mostrarCantidad() {
        let cantidad = Math.max(1, pasesActuales - 1);

        resultado.innerHTML = `
            <div class="resultado-card">
                <h4>¿Cuántos asistirán?</h4>

                <p>
                    Su invitación contempla
                    <strong>${pasesActuales}</strong>
                    ${pasesActuales === 1 ? "lugar" : "lugares"}.
                </p>

                <p>Selecciona el número de personas que asistirán.</p>

                <div class="selector-asistentes">
                    <button type="button" id="menos" class="selector-btn">−</button>
                    <div id="cantidad" class="selector-numero">${cantidad}</div>
                    <button type="button" id="mas" class="selector-btn">+</button>
                </div>

                <button type="button" id="continuarCantidad" class="btn btn-primary">
                    Confirmar cantidad
                </button>

                <button type="button" id="regresarOpciones" class="rsvp-link">
                    Regresar
                </button>
            </div>
        `;

        const numero = document.getElementById("cantidad");

        document.getElementById("menos").addEventListener("click", () => {
            if (cantidad > 1) {
                cantidad--;
                numero.textContent = cantidad;
            }
        });

        document.getElementById("mas").addEventListener("click", () => {
            if (cantidad < pasesActuales) {
                cantidad++;
                numero.textContent = cantidad;
            }
        });

        document.getElementById("continuarCantidad")
            .addEventListener("click", e => {
                registrar(cantidad, e.currentTarget);
            });

        document.getElementById("regresarOpciones")
            .addEventListener("click", mostrarInvitacion);
    }

    // ETAPA 5: REGISTRAR CONFIRMACIÓN

    async function registrar(cantidad, boton) {
        if (!plazoAbierto()) {
            mensajePlazo();
            return;
        }

        boton.disabled = true;
        boton.textContent = "Registrando…";

        try {
            const respuesta = await fetch(URL_APPS_SCRIPT, {
                method: "POST",
                body: JSON.stringify({
                    id: invitadoActual.id,
                    codigo: codigoActual,
                    cantidad: cantidad
                })
            });

            const datos = await respuesta.json();

            if (!datos.ok) {
                if (datos.cerrado) {
                    mensajePlazo();
                    return;
                }

                if (datos.yaConfirmado) {
                    mostrarYaConfirmado(
                        Number(datos.cantidad) || 0,
                        datos.mesa || mesaActual
                    );
                    return;
                }

                mostrarMensaje(
                    datos.mensaje || "No se pudo registrar la confirmación."
                );

                boton.disabled = false;
                boton.textContent = "Intentar nuevamente";
                return;
            }

            mesaActual = datos.mesa;

            localStorage.setItem(
                `rsvpConfirmacion_${invitadoActual.id}`,
                JSON.stringify({
                    invitadoId: invitadoActual.id,
                    nombre: invitadoActual.nombre,
                    cantidad: cantidad,
                    confirmado: true,
                    fecha: new Date().toISOString()
                })
            );

            mostrarGracias(cantidad);

        } catch (error) {
            console.error(error);

            mostrarMensaje(
                "No pudimos registrar tu confirmación. Intenta nuevamente."
            );

            boton.disabled = false;
            boton.textContent = "Intentar nuevamente";
        }
    }

    // ETAPA 6: GRACIAS

    function mostrarGracias(cantidad) {
        resultado.innerHTML = `
            <div class="resultado-card rsvp-final">
                <div class="rsvp-final-icon">💙</div>

                <h4>¡Gracias, Fam. ${invitadoActual.nombre}!</h4>

                <p>
                    Nos alegra mucho saber que compartirán
                    este día con nosotros. 💙
                </p>

                <p>
                    Han confirmado
                    <strong>
                        ${cantidad}
                        ${cantidad === 1 ? "lugar" : "lugares"}
                    </strong>
                    para nuestra celebración.
                </p>

                <p class="rsvp-mesa">
                    Tu mesa asignada:<br>
                    <span>${mesaActual}</span>
                </p>

                <p class="rsvp-captura">
                    Te recomendamos tomar una captura de pantalla
                    para recordar tu mesa el día de nuestra celebración.
                </p>

                <button type="button" id="salirRSVP" class="btn btn-primary">
                    Salir
                </button>
            </div>
        `;

        document.getElementById("salirRSVP")
            .addEventListener("click", cerrarModal);
    }

    // ETAPA 7: YA CONFIRMADO

    function mostrarYaConfirmado(cantidad, mesa = mesaActual) {
        resultado.innerHTML = `
            <div class="resultado-card rsvp-final">
                <div class="rsvp-final-icon">💙</div>

                <h4>¡Gracias, Fam. ${invitadoActual.nombre}!</h4>

                <p>
                    Su asistencia ya fue confirmada con
                    <strong>
                        ${cantidad}
                        ${cantidad === 1 ? "lugar" : "lugares"}
                    </strong>
                    para nuestra celebración.
                </p>

                <p class="rsvp-mesa">
                    Tu mesa asignada:<br>
                    <span>${mesa}</span>
                </p>

                <p class="rsvp-captura">
                    Te recomendamos tomar una captura de pantalla
                    para recordar tu mesa el día de nuestra celebración.
                </p>

                <button type="button" id="salirRSVP" class="btn btn-primary">
                    Salir
                </button>
            </div>
        `;

        document.getElementById("salirRSVP")
            .addEventListener("click", cerrarModal);
    }

    function mostrarMensaje(mensaje) {
        resultado.insertAdjacentHTML(
            "beforeend",
            `<p class="rsvp-mensaje">${mensaje}</p>`
        );
    }

    btnAbrir.addEventListener("click", () => {
        modal.classList.add("active");

        if (!plazoAbierto()) {
            mensajePlazo();
        } else {
            mostrarApellidos();
        }
    });

    cerrar.addEventListener("click", cerrarModal);

    modal.addEventListener("click", e => {
        if (e.target === modal) cerrarModal();
    });

});
