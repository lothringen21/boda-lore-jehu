const musica = document.getElementById("musica");
export function iniciarMusica(){
    if(!musica) return;
    musica.volume = 0;
    musica.currentTime = 0;
    musica.play().catch(()=>{});
    let volumen = 0;
    const fade = setInterval(()=>{
        volumen += 0.01;
        if(volumen >= 1){
            volumen = 1;
            clearInterval(fade);
        }
        musica.volume = volumen;
    },60);
}