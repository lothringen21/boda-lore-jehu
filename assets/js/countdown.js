const fechaBoda = new Date("March 14, 2027 14:30:00").getTime();

const frases = [

    "Cada día nos acerca al momento más esperado.",

    "La espera también forma parte de nuestra historia.",

    "Gracias por acompañarnos en este capítulo tan especial.",

    "Muy pronto diremos: Sí, acepto."

];

let indiceFrase = 0;

const frase = document.getElementById("fraseCountdown");

setInterval(()=>{

    frase.style.opacity="0";

    setTimeout(()=>{

        indiceFrase++;

        if(indiceFrase>=frases.length){

            indiceFrase=0;

        }

        frase.textContent=frases[indiceFrase];

        frase.style.opacity="1";

    },500);

},9000);

function actualizarNumero(id, valor){

    const elemento = document.getElementById(id);

    if(elemento.textContent != valor){

        elemento.classList.add("flip");

        setTimeout(()=>{

            elemento.textContent = valor;

            elemento.classList.remove("flip");

        },150);

    }

}

function actualizarCountdown(){

    const ahora = new Date().getTime();

    const diferencia = fechaBoda - ahora;

    if(diferencia<=0){

        document.getElementById("countdown").innerHTML=`

            <h2>💙 ¡Hoy es nuestro gran día!</h2>

            <p class="countdown-message">

                Gracias por acompañarnos en este momento tan especial.

            </p>

        `;

        return;

    }

    const dias = Math.floor(diferencia/(1000*60*60*24));

    const horas = Math.floor((diferencia%(1000*60*60*24))/(1000*60*60));

    const minutos = Math.floor((diferencia%(1000*60*60))/(1000*60));

    const segundos = Math.floor((diferencia%(1000*60))/1000);

    actualizarNumero("dias",dias);

actualizarNumero(
    "horas",
    String(horas).padStart(2,"0")
);

actualizarNumero(
    "minutos",
    String(minutos).padStart(2,"0")
);

actualizarNumero(
    "segundos",
    String(segundos).padStart(2,"0")
);

}

actualizarCountdown();

setInterval(actualizarCountdown,1000);