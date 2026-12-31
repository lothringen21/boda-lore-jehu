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

    const URL_MESA_REGALOS =
        "https://www.amazon.com.mx/wedding/guest-view/3H4P01EBMVYRY";

    /* =========================
       CREAR MODAL
    ========================= */

    const modal = document.createElement("div");

    modal.id = "regalosModal";
    modal.className = "regalos-modal";

    modal.innerHTML = `
        <div class="regalos-overlay"></div>

        <div class="regalos-box">

            <div class="regalos-icon">
                🤍
            </div>

            <h3 id="regalosTitulo">
                Con mucho cariño, gracias por estar con nosotros.
            </h3>

            <div class="regalos-divider"></div>

            <p>
                Su apoyo y cariño ya forman parte de este día
                tan especial para nosotros.
            </p>

            <p>
                <strong>No es necesario que nos obsequien nada.</strong>
            </p>

            <p>
                Lo que han hecho por nosotros lo recibimos
                con muchísimo agradecimiento.
            </p>

            <p>
                Gracias por ser parte de nuestra historia. 💙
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

    document.body.appendChild(modal);

    const cerrarRegalos =
        document.getElementById("cerrarRegalos");

    /* =========================
       ABRIR MODAL
    ========================= */

    function mostrarModalRegalos() {
        modal.classList.add("active");
    }

    /* =========================
       CERRAR MODAL
    ========================= */

    function cerrarModalRegalos() {
        modal.classList.remove("active");
    }

    cerrarRegalos.addEventListener(
        "click",
        cerrarModalRegalos
    );

    modal
        .querySelector(".regalos-overlay")
        .addEventListener(
            "click",
            cerrarModalRegalos
        );

    /* =========================
       CARGAR INVITADOS
    ========================= */

    let invitados = [];

    fetch("assets/data/invitados.json")
        .then(respuesta => {

            if (!respuesta.ok) {
                throw new Error(
                    "No se pudo cargar invitados.json"
                );
            }

            return respuesta.json();
        })
        .then(data => {

            invitados = data;

            console.log(
                "Mesa de Regalos: invitados cargados."
            );

        })
        .catch(error => {

            console.error(
                "Mesa de Regalos:",
                error
            );

        });

    /* =========================
       CLICK EN MESA DE REGALOS
    ========================= */

    btnMesa.addEventListener("click", async (e) => {

        e.preventDefault();

        /* =========================
           COMPROBAR RSVP
        ========================= */

        const rsvpConfirmado =
            localStorage.getItem("rsvpConfirmado");

        const invitadoId =
            localStorage.getItem("invitadoId");

        /* Si todavía no confirmó */

        if (
            rsvpConfirmado !== "true" ||
            !invitadoId
        ) {

            mostrarModalRSVPPendiente();

            return;
        }

        /* =========================
           ESPERAR A QUE CARGUE JSON
        ========================= */

        if (invitados.length === 0) {

            try {

                const respuesta =
                    await fetch(
                        "assets/data/invitados.json"
                    );

                if (!respuesta.ok) {
                    throw new Error(
                        "No se pudo cargar invitados.json"
                    );
                }

                invitados =
                    await respuesta.json();

            } catch (error) {

                console.error(
                    "Mesa de Regalos:",
                    error
                );

                /* Si no podemos comprobar,
                   no dejamos pasar automáticamente */

                mostrarModalError();

                return;
            }
        }

        /* =========================
           BUSCAR INVITADO
        ========================= */

        const invitado =
            invitados.find(item =>
                String(item.id).trim().toLowerCase()
                ===
                String(invitadoId).trim().toLowerCase()
            );

        if (!invitado) {

            console.error(
                "No se encontró el invitado:",
                invitadoId
            );

            mostrarModalError();

            return;
        }

        /* =========================
           FAMILIA BLOQUEADA
        ========================= */

        if (invitado.mesaRegalosBloqueada === true) {

            mostrarModalRegalos();

            return;
        }

        /* =========================
           FAMILIA NO BLOQUEADA
        ========================= */

        window.open(
            URL_MESA_REGALOS,
            "_blank",
            "noopener"
        );
    });

    /* =========================
       MODAL RSVP PENDIENTE
    ========================= */

    function mostrarModalRSVPPendiente() {

        modal.innerHTML = `
            <div class="regalos-overlay"></div>

            <div class="regalos-box">

                <div class="regalos-icon">
                    💌
                </div>

                <h3>
                    Antes de continuar...
                </h3>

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

        modal.classList.add("active");

        document
            .getElementById("cerrarPendiente")
            .addEventListener(
                "click",
                cerrarModalRegalos
            );

        document
            .querySelector("#regalosModal .regalos-overlay")
            .addEventListener(
                "click",
                cerrarModalRegalos
            );

        document
            .getElementById("irRSVP")
            .addEventListener(
                "click",
                () => {

                    cerrarModalRegalos();

                    const btnRSVP =
                        document.getElementById(
                            "btnRSVP"
                        );

                    if (btnRSVP) {

                        btnRSVP.click();

                    } else {

                        console.error(
                            "No se encontró #btnRSVP."
                        );
                    }
                }
            );
    }

    /* =========================
       MODAL DE ERROR
    ========================= */

    function mostrarModalError() {

        modal.innerHTML = `
            <div class="regalos-overlay"></div>

            <div class="regalos-box">

                <div class="regalos-icon">
                    🤍
                </div>

                <h3>
                    Un momento, por favor
                </h3>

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

        modal.classList.add("active");

        document
            .getElementById("cerrarErrorRegalos")
            .addEventListener(
                "click",
                cerrarModalRegalos
            );

        document
            .querySelector("#regalosModal .regalos-overlay")
            .addEventListener(
                "click",
                cerrarModalRegalos
            );
    }

});