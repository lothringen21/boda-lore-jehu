
document.addEventListener("DOMContentLoaded", () => {

    /* =========================
       ELEMENTOS
    ========================= */

    const btnMesa = document.getElementById("btnMesaRegalos");

    if (!btnMesa) {
        console.error("Mesa de Regalos: no se encontró #btnMesaRegalos.");
        return;
    }

    /* =========================
       CONFIGURACIÓN
    ========================= */

    const URL_APPS_SCRIPT =
        "https://script.google.com/macros/s/AKfycby8LgNfYs1Dubd3SY3plDsiyWHoesxHtukmh2UoUz-Xw2p67KnSH3xESKzS7nQGbBZTFA/exec";

    const URL_MESA_REGALOS =
        "https://www.amazon.com.mx/wedding/guest-view/3H4P01EBMVYRY";

    const FAMILIAS_BLOQUEADAS = [
        "Martínez Rodríguez",
        "Bassocoh Rodríguez",
        "Rodríguez Torres",
        "Rodríguez Rocha",
        "Raquel Rodríguez Reyes",
        "Virginia Rodríguez Reyes",
        "Quevedo López"
    ];

    /* =========================
       NORMALIZAR TEXTO
    ========================= */

    function normalizarTexto(texto) {
        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, " ");
    }

    /* =========================
       CREAR MODAL
    ========================= */

    const modal = document.createElement("div");

    modal.id = "regalosModal";
    modal.className = "regalos-modal";

    document.body.appendChild(modal);

    /* =========================
       ABRIR Y CERRAR
    ========================= */

    function abrirModal() {
        modal.classList.add("active");
    }

    function cerrarModal() {
        modal.classList.remove("active");
    }

    /* =========================
       CONSULTAR APPS SCRIPT
       JSONP PARA VALIDAR INVITADO
    ========================= */

    function consultarServidor(params) {
        return new Promise((resolve, reject) => {

            const callback = "respuestaMesaRegalos";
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

    /* =========================
       MENSAJE RSVP PENDIENTE
    ========================= */

    function mostrarModalRSVPPendiente() {

        modal.innerHTML = `
            <div class="regalos-overlay"></div>

            <div class="regalos-box">

                <div class="regalos-icon">💌</div>

                <h3>Antes de continuar...</h3>

                <div class="regalos-divider"></div>

                <p>
                    Nos encantaría saber primero
                    si podremos contar contigo
                    en este día tan especial.
                </p>

                <p>
                    Por favor, confirma tu asistencia
                    antes de consultar nuestra Mesa
                    de Regalos.
                </p>

                <button
                    type="button"
                    id="irRSVP"
                    class="btn btn-primary">
                    CONFIRMAR ASISTENCIA
                </button>

                <button
                    type="button"
                    id="cerrarPendiente"
                    class="regalos-cancelar">
                    Cerrar
                </button>

            </div>
        `;

        abrirModal();

        document.getElementById("cerrarPendiente")
            .addEventListener("click", cerrarModal);

        modal.querySelector(".regalos-overlay")
            .addEventListener("click", cerrarModal);

        document.getElementById("irRSVP")
            .addEventListener("click", () => {

                cerrarModal();

                const btnRSVP = document.getElementById("btnRSVP");

                if (btnRSVP) {
                    btnRSVP.click();
                } else {
                    console.error("No se encontró #btnRSVP.");
                }
            });
    }

    /* =========================
       MENSAJE FAMILIAS APOYADORAS
    ========================= */

    function mostrarModalAgradecimiento() {

        modal.innerHTML = `
            <div class="regalos-overlay"></div>

            <div class="regalos-box">

                <div class="regalos-icon">🤍</div>

                <h3>
                    Con mucho cariño, gracias por estar con nosotros.
                </h3>

                <div class="regalos-divider"></div>

                <p>
                    Su apoyo, cariño y generosidad ya forman
                    parte de este día tan especial para nosotros.
                </p>

                <p>
                    <strong>
                        Ya nos han apoyado de muchas maneras
                        y no es necesario que nos obsequien nada más.
                    </strong>
                </p>

                <p>
                    Lo que han hecho por nosotros lo recibimos
                    con muchísimo agradecimiento y lo llevamos
                    en el corazón.
                </p>

                <p>
                    Gracias por acompañarnos y ser parte
                    de nuestra historia. 💙
                </p>

                <p class="regalos-firma">
                    Con cariño,<br>
                    <strong>Lore & Jehú</strong>
                </p>

                <button
                    type="button"
                    id="cerrarRegalos"
                    class="btn btn-primary">
                    CONTINUAR CON LA INVITACIÓN
                </button>

            </div>
        `;

        abrirModal();

        document.getElementById("cerrarRegalos")
            .addEventListener("click", cerrarModal);

        modal.querySelector(".regalos-overlay")
            .addEventListener("click", cerrarModal);
    }

    /* =========================
       MENSAJE DE ERROR
    ========================= */

    function mostrarModalError() {

        modal.innerHTML = `
            <div class="regalos-overlay"></div>

            <div class="regalos-box">

                <div class="regalos-icon">🤍</div>

                <h3>Un momento, por favor</h3>

                <div class="regalos-divider"></div>

                <p>
                    No pudimos verificar tu invitación
                    en este momento.
                </p>

                <p>
                    Por favor, intenta nuevamente
                    en unos segundos.
                </p>

                <button
                    type="button"
                    id="cerrarErrorRegalos"
                    class="btn btn-primary">
                    CONTINUAR CON LA INVITACIÓN
                </button>

            </div>
        `;

        abrirModal();

        document.getElementById("cerrarErrorRegalos")
            .addEventListener("click", cerrarModal);

        modal.querySelector(".regalos-overlay")
            .addEventListener("click", cerrarModal);
    }

    /* =========================
       VALIDAR INVITADO
    ========================= */

    async function validarInvitado() {

        const invitadoId = localStorage.getItem("invitadoId");
        const codigo = localStorage.getItem("codigoPrivado");

        if (!invitadoId || !codigo) {
            return null;
        }

        const respuesta = await consultarServidor({
            accion: "validar",
            id: invitadoId,
            codigo: codigo
        });

        if (!respuesta || !respuesta.ok) {
            return null;
        }

        return respuesta;
    }

    /* =========================
       CLICK MESA DE REGALOS
    ========================= */

    btnMesa.addEventListener("click", async (e) => {

        e.preventDefault();

        /* =========================
           COMPROBAR CONFIRMACIÓN
        ========================= */

        const invitadoId = localStorage.getItem("invitadoId");

        const rsvpConfirmado =
            localStorage.getItem(`rsvpConfirmacion_${invitadoId}`);

        let confirmacion = null;

        try {

            if (rsvpConfirmado) {
                confirmacion = JSON.parse(rsvpConfirmado);
            }

        } catch (error) {
            console.error("Error leyendo confirmación local:", error);
        }

        if (
            !invitadoId ||
            !confirmacion ||
            confirmacion.confirmado !== true
        ) {

            mostrarModalRSVPPendiente();

            return;
        }

        /* =========================
           VALIDAR INVITADO EN SHEETS
        ========================= */

        try {

            const invitado = await validarInvitado();

            if (!invitado) {
                mostrarModalError();
                return;
            }

            /* =========================
               VERIFICAR FAMILIA BLOQUEADA
            ========================= */

            const nombreFamilia = normalizarTexto(
                invitado.familia || invitado.nombre
            );

            const bloqueada = FAMILIAS_BLOQUEADAS.some(
                familia => normalizarTexto(familia) === nombreFamilia
            );

            if (bloqueada) {

                mostrarModalAgradecimiento();

                return;
            }

            /* =========================
               ABRIR AMAZON
            ========================= */

            window.open(
                URL_MESA_REGALOS,
                "_blank",
                "noopener"
            );

        } catch (error) {

            console.error("Mesa de Regalos:", error);

            mostrarModalError();
        }
    });

});
