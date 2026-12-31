import { iniciarMusica } from "./music.js";


const hero = document.getElementById("hero");
const intro = document.getElementById("intro");
const texto = document.getElementById("introTexto");
const boton = document.getElementById("btnAbrir");
const contenido = document.getElementById("contenido");
const historia = document.getElementById("historia");


/*==================================================
FRASES DEL INTRO
==================================================*/

const frases = [

    "Toda gran historia tiene un comienzo...",

    "Esta es<br>la nuestra."

];


/*==================================================
DURACIONES
==================================================*/

const DURACION_FRASE = 3200;

const PAUSA_ENTRE_FRASES = 700;

const DURACION_HERO = 1500;

const DURACION_FADE = 1500;


/*==================================================
CONTROL
==================================================*/

let indice = 0;

let ejecutando = false;


/*==================================================
BOTÓN ABRIR INVITACIÓN
==================================================*/

if (boton) {

    boton.addEventListener(
        "click",
        iniciarIntro
    );

}


/*==================================================
INICIAR INTRO
==================================================*/

function iniciarIntro(){

    if (ejecutando) return;

    ejecutando = true;

    boton.disabled = true;


    /*----------------------------------------------
    INICIAR MÚSICA
    ----------------------------------------------*/

    iniciarMusica();


    /*----------------------------------------------
    EL HERO COMIENZA A DESAPARECER
    ----------------------------------------------*/

    hero.classList.add("hero-hide");


    /*----------------------------------------------
    EL INTRO APARECE AL MISMO TIEMPO
    ----------------------------------------------*/

    intro.classList.add("active");


    /*----------------------------------------------
    MOSTRAR PRIMERA FRASE
    ----------------------------------------------*/

    setTimeout(() => {

        mostrarFrase();

    }, 500);


    /*----------------------------------------------
    OCULTAR HERO CUANDO TERMINÓ SU TRANSICIÓN
    ----------------------------------------------*/

    setTimeout(() => {

        hero.style.display = "none";

    }, DURACION_HERO);

}


/*==================================================
MOSTRAR FRASES
==================================================*/

function mostrarFrase(){

    texto.classList.remove("show");


    /* Fuerza a reiniciar la animación */

    void texto.offsetWidth;


    texto.innerHTML = frases[indice];

    texto.classList.add("show");


    setTimeout(() => {

        indice++;


        if (indice < frases.length) {

            setTimeout(
                mostrarFrase,
                PAUSA_ENTRE_FRASES
            );

        } else {

            setTimeout(
                finalizarIntro,
                PAUSA_ENTRE_FRASES
            );

        }

    }, DURACION_FRASE);

}


/*==================================================
FINALIZAR INTRO
==================================================*/

function finalizarIntro(){

    intro.classList.remove("active");


    setTimeout(() => {

        intro.style.display = "none";

        mostrarContenido();

    }, DURACION_FADE);

}


/*==================================================
MOSTRAR INVITACIÓN
==================================================*/

function mostrarContenido(){

    contenido.style.display = "block";


    requestAnimationFrame(() => {

        contenido.style.opacity = "1";

    });


    if (historia){

        historia.classList.add("show");


        historia.scrollIntoView({

            behavior:"smooth",

            block:"start"

        });

    }

}