
import Menu from "./Menu.js";
import EscenaPrueba from "./EscenaPrueba.js";
import EscenaManolo from "./EscenaManolo.js";
import Bomba_minijuego from "./Bomba_minijuego.js";
import Selector from "./Selector.js";
import Kendama_minijuego from "./Kendama_minijuego.js";
import Limpieza_minijuego from "./Limpieza_minijuego.js";
import Pesca_minijuego from "./Pesca_minijuego.js";
import Profesor_minijuego from "./Profesor_minijuego.js";
import Shooter_minijuego from "./Shooter_minijuego.js";
import TableroPrincipal from "./TableroPrincipal.js";
import Tienda from "./Tienda.js";
import ZonaApuestas from "./ZonaApuestas.js";
import Creditos from "./Creditos.js";
import Opciones from "./Opciones.js";
import Ruleta from "./Ruleta.js";
import Ruleta_Rusa from "./Ruleta_Rusa.js";
import PantallaCarga from "./PantallaCarga.js";
import Intro from "./Intro.js";
import OverlayInfierno from './OverlayInfierno.js';
import GameOver from "./GameOver.js";
import Victoria from "./Victoria.js";

//configuración del juego
let config = {
    type: Phaser.AUTO,
    parent: "game",
    width: 960,
    height: 540,
    pixelArt: true,
    transparent: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        fullscreenTarget: 'game'
    },
    scene: [
        Intro,
        Menu,
        OverlayInfierno,
        PantallaCarga,
        TableroPrincipal,
        Tienda,
        ZonaApuestas,
        Ruleta,
        Ruleta_Rusa,
        EscenaManolo,
        EscenaPrueba,
        Selector,
        Kendama_minijuego,
        Bomba_minijuego,
        Pesca_minijuego,
        Limpieza_minijuego,
        Profesor_minijuego,
        Shooter_minijuego,
        Creditos,
        GameOver,
        Victoria,
        Opciones
    ],
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 200 },
            debug: false
        }
    }
};

const game = new Phaser.Game(config);

let scrollGuardado = 0;

//permito cambiar la pantalla completa con la tecla f
window.addEventListener('keydown', (e) =>
{
    if (e.key === 'f' || e.key === 'F')
    {
        if (game.scale.isFullscreen)
        {
            game.scale.stopFullscreen();
        }
        else
        {
            scrollGuardado = window.scrollY;
            game.scale.startFullscreen();
        }
    }
});

//restauro el scroll al salir de pantalla completa
document.addEventListener('fullscreenchange', () =>
{
    if (!document.fullscreenElement)
    {
        setTimeout(() =>
        {
            window.scrollTo(0, scrollGuardado);
        }, 0);
    }
});
