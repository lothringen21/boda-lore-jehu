
/*=========================================
CALENDAR MODULE
LORE & JEHÚ
=========================================*/

document.addEventListener("DOMContentLoaded", () => {

    const btnCalendario = document.getElementById("abrirCalendario");
    const modal = document.getElementById("calendarModal");
    const cerrar = document.getElementById("cerrarCalendar");

    const google = document.getElementById("googleCalendar");
    const outlook = document.getElementById("outlookCalendar");
    const apple = document.getElementById("appleCalendar");

    /*=========================================
    DATOS DEL EVENTO
    =========================================*/

    const evento = {
        titulo: "Boda de Lore & Jehú",

        descripcion: `Nos daría muchísima alegría compartir este día contigo.

📍 Jardín de Eventos Los Limones

C. Miranda S/N, Zoquiapan, Ixtapaluca, Estado de México.

¡Te esperamos!

⚠️ IMPORTANTE: PUNTUALIDAD

Les pedimos llegar puntualmente. La puerta se cerrará a las 2:50 p. m. y no se permitirá el acceso después de las 3:00 p. m.

Por respeto a los organizadores, no podremos abrir la puerta nuevamente después de ese horario. Agradecemos mucho su comprensión.

📍 Jardín de Eventos Los Limones

C. Miranda S/N, Zoquiapan, Ixtapaluca, Estado de México.

¡Te esperamos!`,

        lugar: "Jardín de Eventos Los Limones, Ixtapaluca, Estado de México",

        inicio: "2027-03-14T14:30:00",
        fin: "2027-03-14T22:00:00",

        inicioGoogle: "20270314T143000",
        finGoogle: "20270314T220000"
    };

    /*=========================================
    ABRIR MODAL
    =========================================*/

    btnCalendario?.addEventListener("click", (e) => {
        e.preventDefault();

        modal?.classList.add("active");
        document.body.style.overflow = "hidden";
    });

    /*=========================================
    CERRAR MODAL
    =========================================*/

    function cerrarModal() {
        modal?.classList.remove("active");
        document.body.style.overflow = "";
    }

    cerrar?.addEventListener("click", cerrarModal);

    modal?.addEventListener("click", (e) => {
        if (e.target === modal) {
            cerrarModal();
        }
    });

    /*=========================================
    GOOGLE CALENDAR
    =========================================*/

    if (google) {
        const parametrosGoogle = new URLSearchParams({
            action: "TEMPLATE",
            text: evento.titulo,
            dates: `${evento.inicioGoogle}/${evento.finGoogle}`,
            ctz: "America/Mexico_City",
            location: evento.lugar,
            details: evento.descripcion
        });

        google.href =
            "https://calendar.google.com/calendar/render?" +
            parametrosGoogle.toString();

        google.target = "_blank";
        google.rel = "noopener noreferrer";
    }

    /*=========================================
    OUTLOOK CALENDAR
    =========================================*/

    if (outlook) {
        const parametrosOutlook = new URLSearchParams({
            path: "/calendar/action/compose",
            rru: "addevent",
            subject: evento.titulo,
            startdt: evento.inicio,
            enddt: evento.fin,
            location: evento.lugar,
            body: evento.descripcion
        });

        outlook.href =
            "https://outlook.live.com/calendar/0/deeplink/compose?" +
            parametrosOutlook.toString();

        outlook.target = "_blank";
        outlook.rel = "noopener noreferrer";
    }

    /*=========================================
    APPLE / IPHONE / ARCHIVO ICS
    =========================================*/

    apple?.addEventListener("click", (e) => {
        e.preventDefault();

        const ics = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Lore y Jehu//Boda//ES",
            "CALSCALE:GREGORIAN",
            "METHOD:PUBLISH",
            "BEGIN:VTIMEZONE",
            "TZID:America/Mexico_City",
            "BEGIN:STANDARD",
            "DTSTART:20260101T000000",
            "TZOFFSETFROM:-0600",
            "TZOFFSETTO:-0600",
            "TZNAME:CST",
            "END:STANDARD",
            "END:VTIMEZONE",
            "BEGIN:VEVENT",
            "UID:lore-jehu-boda-20270314@lore-jehu",
            "DTSTAMP:20261226T120000Z",
            "DTSTART;TZID=America/Mexico_City:20270314T143000",
            "DTEND;TZID=America/Mexico_City:20270314T220000",
            "SUMMARY:Boda de Lore & Jehú",
            "LOCATION:Jardín de Eventos Los Limones\\, C. Miranda S/N\\, Zoquiapan\\, Ixtapaluca\\, Estado de México",
            "DESCRIPTION:Nos daría muchísima alegría compartir este día contigo.\\n\\nJardín de Eventos Los Limones\\, Ixtapaluca\\, Estado de México.\\n\\n¡Te esperamos!",
            "STATUS:CONFIRMED",
            "END:VEVENT",
            "END:VCALENDAR"
        ].join("\r\n");

        const blob = new Blob(
            [ics],
            { type: "text/calendar;charset=utf-8" }
        );

        const url = URL.createObjectURL(blob);
        const enlace = document.createElement("a");

        enlace.href = url;
        enlace.download = "Lore-Jehu-Boda.ics";

        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 3000);
    });

});