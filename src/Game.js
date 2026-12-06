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
import PantallaCarga from "./PantallaCarga.js";


/**
 * Inicio del juego en Phaser. Creamos el archivo de configuración del juego y creamos
 * la clase Game de Phaser, encargada de crear e iniciar el juego.
 */
let config = {
	type: Phaser.AUTO,
	parent: "game",
	width:  960,
	height: 540,
	pixelArt: true,
	transparent: true,
	scale: {
		mode: Phaser.Scale.FIT,
		autoCenter: Phaser.Scale.CENTER_BOTH,
		fullscreenTarget: 'game'
	},
	scene: [   Menu, PantallaCarga, TableroPrincipal, Tienda, ZonaApuestas, Ruleta, EscenaManolo, EscenaPrueba, Selector , Kendama_minijuego, Bomba_minijuego, Pesca_minijuego,  Limpieza_minijuego, Profesor_minijuego, Shooter_minijuego, Creditos, Opciones],	// Decimos a Phaser cual es nuestra escena, en nuestro caso el menú principal
	physics: { 
		default: 'arcade', 
		arcade: { 
			gravity: { y: 200 }, 
			debug: false 
		} 
	}
};

const game = new Phaser.Game(config);

const gameContainer = document.getElementById('game');
const botonPantallaCompleta = document.createElement('button');
let pantallaCompleta = false;
let scrollGuardado = 0;
botonPantallaCompleta.id = 'btn-fullscreen';
botonPantallaCompleta.textContent = '⛶';
botonPantallaCompleta.title = 'Pantalla completa (F)';
gameContainer.appendChild(botonPantallaCompleta);

botonPantallaCompleta.addEventListener('click', () => 
{
	if(!pantallaCompleta)
	{
		scrollGuardado = window.scrollY;
		game.scale.startFullscreen();	
	}
	else game.scale.stopFullscreen();
});

window.addEventListener('keydown', (e) => 
{
	if(e.key === 'f' || e.key === 'F')
	{
		scrollGuardado = window.scrollY;
		game.scale.startFullscreen();
	}
});

document.addEventListener('fullscreenchange', () => {
	if (document.fullscreenElement) 
	{
		botonPantallaCompleta.textContent = '✕';
		pantallaCompleta = true;
	} else 
	{
		botonPantallaCompleta.textContent = '⛶';
		pantallaCompleta = false;
		//Esto arregla que al salir aparecías muy abajo en la página
		setTimeout(() => {
			window.scrollTo(0, scrollGuardado);
		}, 0);
	}
});

// preload - método de las escenas donde se pueden cargar los recursos que necesitaremos
function preload (){
		//Cargamos assets de una URL de otra web
		//this.load.setBaseURL('http://labs.phaser.io');
		//this.load.image('sky', 'assets/skies/space.png');
		//this.load.image('logo', 'assets/sprites/phaser3-logo.png');
		//this.load.image('red', 'assets/particles/red.png');
		
		//Cargamos los assets desde nuestra raiz del proyecto
		this.load.image('sky', 'assets/ejemplo/space.png');
		this.load.image('logo', 'assets/ejemplo/phaser3-logo.png');
		this.load.image('red', 'assets/ejemplo/red.png');
}

// create - método de las escenas que se llama una vez la escena está instanciada
function create ()
{
		//Las imagenes tienen como origen el centro por defecto
		//this.add.image(400, 300, 'sky');
		
		//Imagen con origen superior izquierdo
		this.add.image(0, 0, 'sky').setOrigin(0, 0);

		var emitter = this.add.particles(0,0, "red", {
			speed: 100,
			scale: { start: 1, end: 0 },
			blendMode: 'ADD'
		});

		var logo = this.physics.add.image(400, 100, 'logo');

		logo.setVelocity(100, 200);
		logo.setBounce(1, 1);
		logo.setCollideWorldBounds(true);

		emitter.startFollow(logo);
}

// las escenas también tienen el método init() y update(time, delta)
// init - se ejecuta cuando se carga la escena. Aquí se pueden pasar datos entre escenas.
// update - se llama cada ciclo de juego, para modificar el estado