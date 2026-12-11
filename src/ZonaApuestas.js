import {variablesSingleton} from "./VariablesGlobales.js";

export default class ZonaApuestas extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'apuestas' });
    }

    init(datos = {})
    {
        //guardo la referencia al tablero principal
        this.tablero = datos.tablero;
    }

    preload()
    {
        this.load.image('muerte', 'assets/characters/Muerte.png');
        this.load.image('Pistola', 'assets/apuestas/Glock.png');
        this.load.image('Ruleta', 'assets/apuestas/Ruleta.png');
        this.load.image('Kratos', 'assets/apuestas/KratosAnimu.png');
        this.load.spritesheet('fondo', 'assets/backgrounds/FondoMuerte.png', {
        frameWidth: 256,
        frameHeight: 256
        });
    }

    create()
    {
        //muestro las apuestas con un fundido de entrada
        this.cameras.main.fadeIn(550, 0, 0, 0);

        //Creo a la muerte
        const muerte = this.add.image(this.scale.width/2, this.scale.height/2 + 30, 'muerte');
        muerte.setDisplaySize(700, 600);

        //Animacion del fondo
        this.anims.create({
        key: 'fondoanim',
        frames: this.anims.generateFrameNumbers('fondo', { start: 0, end: 4 }),
        frameRate: 8, 
        repeat: -1 
        });

        //Creo el fondo
        this.fondo = this.add.sprite(this.scale.width/2, this.scale.height/2, 'fondo');
        this.fondo.play('fondoanim');
        this.fondo.setDisplaySize(this.scale.width, this.scale.height);
        this.fondo.setDepth(-1);

        //Imagen de la ruleta (boton)
        const ruleta = this.add.image(175, this.scale.height/2 + 50, 'Ruleta')
        ruleta.setDisplaySize(300,300);

        if (variablesSingleton.jugadorActual && variablesSingleton.jugadorActual.ruletaBloqueada)
        {
            // Si está bloqueada, la ponemos gris, sin interactividad y mostramos un cartel
            ruleta.setTint(0x555555);
            
            this.add.text(175, this.scale.height/2 - 100, 'RULETA BLOQUEADA', {
                fontFamily: 'Isometra',
                fontSize: '20px',
                align: 'center',
                color: '#ff0000',
                backgroundColor: '#000000cc',
                padding: { x: 10, y: 5 },
                wordWrap: { width: 350 }
            }).setOrigin(0.5);
        }
        else
        {
            ruleta.setInteractive({ useHandCursor: true });

            ruleta.on('pointerdown', () => {
                this.scene.start('ruleta');
            });

            ruleta.on('pointerover', () => {
                ruleta.setDisplaySize(350, 350);
            });

            ruleta.on('pointerout', () => {
                ruleta.setDisplaySize(300, 300);
            });
        }
       

        //Imagen de ruleta rusa (boton)
        const ruletarusa = this.add.image(800, this.scale.height/2 + 50, 'Pistola');
        ruletarusa.setDisplaySize(300,200);
        
        if (variablesSingleton.jugadorActual && variablesSingleton.jugadorActual.ruletaRusaBloqueada)
        {
            // Si está bloqueada, la ponemos gris, sin interactividad y mostramos un cartel
            ruletarusa.setTint(0x555555);
            
            this.add.text(800, this.scale.height/2 - 100, 'RULETA RUSA BLOQUEADA', {
                fontFamily: 'Isometra',
                fontSize: '20px',
                align: 'center',
                color: '#ff0000',
                backgroundColor: '#000000cc',
                padding: { x: 10, y: 5 },
                wordWrap: { width: 350 }
            }).setOrigin(0.5);
        }
        else
        {
            // Si no está bloqueada, funciona normal
            ruletarusa.setInteractive({ useHandCursor: true });
            
            ruletarusa.on('pointerdown', () => {
                this.scene.start('ruleta-rusa', { tablero: this.tablero });
            });

            ruletarusa.on('pointerover', () => {
                ruletarusa.setDisplaySize(350, 250);
            });

            ruletarusa.on('pointerout', () => {
                ruletarusa.setDisplaySize(300, 200);
            });
        }

        //botón volver
        const volver = this.add.text(this.scale.width - 24, this.scale.height - 20, 'VOLVER', {
            fontFamily: 'Isometra',
            fontSize: '20px',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 12, y: 6 }
        }).setOrigin(1).setDepth(1).setInteractive({ useHandCursor: true });

        //reanudo el tablero que se quedó pausado al entrar
        volver.once('pointerdown', () =>
        {
            this.scene.stop();
            this.scene.resume('tablero-principal');
            this.tablero.fundidoEntrada();
        });


        variablesSingleton.crearIndicadorVida(this, '#ffffff');
    }
}