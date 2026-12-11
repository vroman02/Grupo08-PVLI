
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
        this.load.image('FondoOpciones', 'assets/backgrounds/FondoOpciones.png');
    }

    create()
    {
        //fondo
        const fondo = this.add.image(480, 270, 'FondoOpciones');
        fondo.setDisplaySize(960, 540);

        //panel semitransparente
        const panel = this.add.rectangle(
            480, 275,
            550, 430,
            0x000000,
            0.65
        );

        //título
        this.add.text(480, 110, 'OPCIONES', {
            fontFamily: 'Isometra',
            fontSize: '48px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        //slider de música
        this.crearSlider(480, 220, 'MÚSICA', variablesSingleton.VolumenMusica, (valor) =>
        {
            variablesSingleton.VolumenMusica = valor;

            if (this.game.musicaFondo != null)
            {
                this.game.musicaFondo.setVolume(valor);
            }
        });

        //slider de efectos
        this.crearSlider(480, 320, 'EFECTOS', variablesSingleton.VolumenEfectos, (valor) =>
        {
            variablesSingleton.VolumenEfectos = valor;
        });

        //texto de pantalla completa
        this.add.text(480, 390, 'PANTALLA COMPLETA', {
            fontFamily: 'Isometra',
            fontSize: '24px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        //botón de pantalla completa
        const botonPantalla = this.add.text(480, 430, '⛶', {
            fontFamily: 'Arial',
            fontSize: '32px',
            color: '#ffffff',
            backgroundColor: '#444444',
            padding: { x: 15, y: 5 }
        }).setOrigin(0.5);

        botonPantalla.setInteractive({ useHandCursor: true });

        //actualizo el símbolo del botón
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

        //actualizo el botón al cambiar de modo
        this.scale.on('fullscreenchange', actualizarBoton);

        //elimino el evento al cerrar la escena
        this.events.once('shutdown', () =>
        {
            this.scale.off('fullscreenchange', actualizarBoton);
        });

        //botón volver
        const boton = this.add.text(750, 475, 'VOLVER', {
            fontSize: '30px',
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

        let textoInfierno = 'MODO INFIERNO: NO';
        if (variablesSingleton.ModoInfierno) textoInfierno = 'MODO INFIERNO: SI';
        
        //BOTON DE ACTIVAR MODO INFIERNO////////////
        let botonModoInfierno = this.add.text(0, 400, textoInfierno, 
        {
        fontSize: '20px',
        fontFamily: 'Isometra',
        color: '#000000',
        backgroundColor: '#d722bc',
        padding: { x: 30, y: 15 },
        align: 'center',
        wordWrap: { width: 450 }
        });

        botonModoInfierno.setInteractive({ useHandCursor: true });

        botonModoInfierno.on('pointerover', () => {
            botonModoInfierno.setStyle({
                color: '#ffffff',
                backgroundColor: '#ed1170'
            });
        });

        botonModoInfierno.on('pointerout', () => {
                botonModoInfierno.setStyle({
                    color: '#000000',
                    backgroundColor: '#ffffff'
                });
            });

        //salir
        botonModoInfierno.on('pointerdown', () => 
        {
            if(!variablesSingleton.ModoInfierno)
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


         //BOTON DE Selector de minijuegos////////////
        let botonSelector = this.add.text(810, 60, 'MINIJUEGOS', {
        fontSize: '30px',
        fontFamily: 'Isometra',
        color: '#000000',
        backgroundColor: '#ffffff',
        padding: { x: 20, y: 12 }
        });

        botonSelector.setOrigin(0.5);
        botonSelector.setInteractive({ useHandCursor: true });

        botonSelector.on('pointerover', () => {
            botonSelector.setStyle({
                color: '#ffffff',
                backgroundColor: '#2274d7'
            });
        });

        botonSelector.on('pointerout', () => {
            botonSelector.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        botonSelector.on('pointerdown', () => {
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
            0x83e5ee
        ).setOrigin(0, 0.5);

        //círculo que se arrastra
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
