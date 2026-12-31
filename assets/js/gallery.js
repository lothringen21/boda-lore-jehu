const fotos = document.querySelectorAll(".foto");
const imagenes = document.querySelectorAll(".foto img");
const visor = document.getElementById("visor");
const visorImg = document.getElementById("visorImg");
const cerrar = document.getElementById("cerrarVisor");

/*=========================
APARICIÓN
=========================*/

const observer = new IntersectionObserver((entries)=>{
    entries.forEach((entry,index)=>{
        if(entry.isIntersecting){
            setTimeout(()=>{
                entry.target.classList.add("visible");
            },index*150);
        }
    });

},{threshold:.25});
fotos.forEach(foto=>observer.observe(foto));

/*=========================
VISOR
=========================*/

imagenes.forEach(img=>{
    img.addEventListener("click",()=>{
        visorImg.src = img.src;
        visor.classList.add("active");
        document.body.style.overflow="hidden";
    });

});

cerrar.addEventListener("click",cerrarVisor);
visor.addEventListener("click",(e)=>{
    if(e.target===visor){
        cerrarVisor();
    }
});

function cerrarVisor(){
    visor.classList.remove("active");
    document.body.style.overflow="";
}