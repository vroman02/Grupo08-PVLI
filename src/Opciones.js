
import { variablesSingleton } from "./VariablesGlobales.js";

export default class Opciones extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'escena-opciones' });
    }

    preload()
    {
        //cargo el fondo de opciones
        this.load.image('FondoOpciones', 'assets/menu/FondoJapones.png');
    }

    create()
    {
        //fondo
        const fondo = this.add.image(480, 270, 'FondoOpciones');
        fondo.setDisplaySize(1050, 600);

       //movimiento suave del fondo
        this.tweens.add({
            targets: fondo,
            x: 500,
            y: 280,
            scale: fondo.scaleX * 1.03,
            duration: 6000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });


        //panel semitransparente a la derecha
        const panel = this.add.rectangle(
            690, 275,
            510, 430,
            0x000000,
            0.65
        );

        //titulo
        this.add.text(690, 95, 'OPCIONES', {
            fontFamily: 'Isometra',
            fontSize: '48px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        //slider de musica
        this.crearSlider(660, 205, 'MÚSICA', variablesSingleton.VolumenMusica, (valor) =>
        {
            variablesSingleton.VolumenMusica = valor;

            if (this.game.musicaFondo != null)
            {
                this.game.musicaFondo.setVolume(valor);
            }
        });

        //slider de efectos
        this.crearSlider(660, 305, 'EFECTOS', variablesSingleton.VolumenEfectos, (valor) =>
        {
            variablesSingleton.VolumenEfectos = valor;
        });

        //texto de pantalla completa
        this.add.text(690, 385, 'PANTALLA COMPLETA', {
            fontFamily: 'Isometra',
            fontSize: '24px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        //boton de pantalla completa
        const botonPantalla = this.add.text(690, 430, '⛶', {
            fontFamily: 'Arial',
            fontSize: '32px',
            color: '#ffffff',
            backgroundColor: '#444444',
            padding: { x: 15, y: 5 }
        }).setOrigin(0.5);

        botonPantalla.setInteractive({ useHandCursor: true });

        //actualizo el simbolo del boton
        const actualizarBoton = () =>
        {
            if (this.scale.isFullscreen)
            {
                botonPantalla.setText('✕');
            }
            else
            {
                botonPantalla.setText('⛶');
            }
        };

        actualizarBoton();

        //activo o desactivo pantalla completa
        botonPantalla.on('pointerdown', () =>
        {
            if (this.scale.isFullscreen)
            {
                this.scale.stopFullscreen();
            }
            else
            {
                this.scale.startFullscreen();
            }
        });

        //actualizo el boton al cambiar de modo
        this.scale.on('fullscreenchange', actualizarBoton);

        //elimino el evento al cerrar la escena
        this.events.once('shutdown', () =>
        {
            this.scale.off('fullscreenchange', actualizarBoton);
        });

        //boton volver
        const boton = this.add.text(15, 15, 'VOLVER', {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: '#90beff',
            backgroundColor: '#ffffff',
            padding: { x: 30, y: 15 }
        });

        boton.setInteractive({ useHandCursor: true });

        boton.on('pointerover', () =>
        {
            boton.setStyle({
                color: '#ffffff',
                backgroundColor: '#83e5ee'
            });
        });

        boton.on('pointerout', () =>
        {
            boton.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        boton.on('pointerdown', () =>
        {
            this.scene.start('menu-principal');
        });

        //modo infierno
        let textoInfierno = 'MODO INFIERNO: NO';

        if (variablesSingleton.ModoInfierno)
        {
            textoInfierno = 'MODO INFIERNO: SI';
        }

        //boton de activar modo infierno a la izquierda
        let botonModoInfierno = this.add.text(160, 400, textoInfierno,
        {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#d722bc',
            padding: { x: 30, y: 15 },
            align: 'center',
            wordWrap: { width: 450 }
        });

        botonModoInfierno.setOrigin(0.5);
        botonModoInfierno.setInteractive({ useHandCursor: true });

        botonModoInfierno.on('pointerover', () =>
        {
            botonModoInfierno.setStyle({
                color: '#ffffff',
                backgroundColor: '#ed1170'
            });
        });

        botonModoInfierno.on('pointerout', () =>
        {
            botonModoInfierno.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        botonModoInfierno.on('pointerdown', () =>
        {
            if (!variablesSingleton.ModoInfierno)
            {
                variablesSingleton.ModoInfierno = true;
                botonModoInfierno.setText('MODO INFIERNO: SI');
            }
            else
            {
                variablesSingleton.ModoInfierno = false;
                botonModoInfierno.setText('MODO INFIERNO: NO');
            }

            console.log(`MODO INFIERNO ACTIVO: ${variablesSingleton.ModoInfierno}`);
        });

        //boton selector de minijuegos a la izquierda
        let botonSelector = this.add.text(140, 300, 'MINIJUEGOS', {
            fontSize: '30px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 12 }
        });

        botonSelector.setOrigin(0.5);
        botonSelector.setInteractive({ useHandCursor: true });

        botonSelector.on('pointerover', () =>
        {
            botonSelector.setStyle({
                color: '#ffffff',
                backgroundColor: '#2274d7'
            });
        });

        botonSelector.on('pointerout', () =>
        {
            botonSelector.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        botonSelector.on('pointerdown', () =>
        {
            variablesSingleton.MinijuegosDebug = true;
            this.scene.start('pantalla-carga', { destino: 'selector-minigames' });
        });
    }

    crearSlider(x, y, nombre, volumenInicial, alCambiar)
    {
        const ancho = 300;

        //texto del ajuste
        this.add.text(x, y - 45, nombre, {
            fontFamily: 'Isometra',
            fontSize: '26px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        //fondo de la barra
        this.add.rectangle(x, y, ancho, 12, 0x444444);

        //parte coloreada de la barra
        const relleno = this.add.rectangle(
            x - ancho / 2,
            y,
            ancho * volumenInicial,
            12,
            0x8B0000
        ).setOrigin(0, 0.5);

        //circulo que se arrastra
        const circulo = this.add.circle(
            x - ancho / 2 + ancho * volumenInicial,
            y,
            14,
            0xffffff
        );

        circulo.setInteractive({ useHandCursor: true });
        this.input.setDraggable(circulo);

        //porcentaje de volumen
        const porcentaje = this.add.text(
            x + 190,
            y,
            Math.round(volumenInicial * 100) + '%',
            {
                fontFamily: 'Isometra',
                fontSize: '22px',
                color: '#ffffff'
            }
        ).setOrigin(0.5);

        //actualizo el volumen al arrastrar
        circulo.on('drag', (pointer, dragX) =>
        {
            let posicion = dragX;

            if (posicion < x - ancho / 2)
            {
                posicion = x - ancho / 2;
            }

            if (posicion > x + ancho / 2)
            {
                posicion = x + ancho / 2;
            }

            circulo.x = posicion;

            const volumen = (posicion - (x - ancho / 2)) / ancho;

            relleno.width = ancho * volumen;
            porcentaje.setText(Math.round(volumen * 100) + '%');

            alCambiar(volumen);
        });
    }
}
