import {variablesSingleton} from "./VariablesGlobales.js";
//VariablesGlobales.crearIndicadorVida(this, '#ffffff');
export default class Ruleta extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'ruleta' });
    }

    preload()
    {
        this.load.image('ruleta', 'assets/apuestas/Ruleta.png');
        this.load.image('puntero', 'assets/apuestas/Puntero.png');
        this.load.image('marco', 'assets/apuestas/Marco.png');
        this.load.spritesheet('fondorule', 'assets/backgrounds/FondoRule.png', {
        frameWidth: 256,
        frameHeight: 256
        });
        this.load.json('colores', 'archivos/ColoresRule.json');
    }

    create()
    {
        //Animacion del fondo
        this.anims.create({
        key: 'fondoanimacion',
        frames: this.anims.generateFrameNumbers('fondorule', { start: 0, end: 5 }),
        frameRate: 8, 
        repeat: -1 
        });

        //Creo el fondo
        this.fondo = this.add.sprite(this.scale.width/2, this.scale.height/2, 'fondorule');
        this.fondo.play('fondoanimacion');
        this.fondo.setDisplaySize(this.scale.width, this.scale.height);
        this.fondo.setDepth(-1);

        //Creo la ruleta
        this.ruleta = this.add.image(this.scale.width/2, this.scale.height/2 - 30, 'ruleta')
        this.ruleta.setDisplaySize(400, 400);

        //Creo el puntero
        const puntero = this.add.image(725, this.scale.height/2 - 30, 'puntero');
        puntero.setDisplaySize(125, 100);

         //Creo el marco
        const marco = this.add.image(830, this.scale.height/2 - 30, 'marco');
        marco.setDisplaySize(150, 200).setDepth(1);

        //Resultado ruleta
        this.resul = 0;

        //Creo array de colores ruleta
        this.colores = this.cache.json.get('colores');

        //Array de colores
        const coloresHex = {
            rojo: 0xff0000,
            negro: 0x000000,
            verde: 0x00ff00
        };

        //Botón girar
        const spin = this.add.text(this.scale.width/2, 485, 'SPIN', {
        fontSize: '30px',
        fontFamily: 'Isometra',
        color: '#ffffff',
        backgroundColor: '#ff0000',
        padding: { x: 30, y: 15 }
        });

        spin.setInteractive({ useHandCursor: true });
        spin.setOrigin(0.5);

        spin.on('pointerover', () => {
            spin.setScale(1.2);
        });

        spin.on('pointerout', () => {
            spin.setScale(1);
        });

        spin.on('pointerdown', () => {

            if (this.txtres) {
                this.txtres.destroy();
            }

            if (this.recuadro) {
                this.recuadro.destroy();
            }

            spin.disableInteractive();
            const vel = Phaser.Math.Between(500, 1500);
            const vueltas = Phaser.Math.Between(1, 4);
            this.tweens.add({
                targets: this.ruleta,
                angle: this.ruleta.angle + 360,
                duration: vel,
                repeat: vueltas,
                onComplete: () => {
                    const fin = Phaser.Math.Between(0, 360);
                    this.tweens.add({
                        targets: this.ruleta,
                        angle: this.ruleta.angle + fin,
                        duration: vel,
                        onComplete: () => {
                            spin.setInteractive({ useHandCursor: true });
                            const sector = 360 / 37;
                            const angulo = Phaser.Math.Wrap(-this.ruleta.angle, 0, 360);
                            this.resul = Math.round(angulo / sector) % 37;
                            this.color = this.colores[this.resul];
                            this.recuadro = this.add.rectangle(830, this.scale.height/2 - 33, 100, 90, coloresHex[this.color]);
                            this.txtres = this.add.text(830, this.scale.height/2 - 33, `${this.resul}`, { fontSize: '40px', fontFamily: 'Isometra', color: '#ffffff'}).setOrigin(0.5);;
                        }
                    });
                }
                
            });
        });

        //Botón volver
        const boton = this.add.text(750, 475, 'VOLVER', {
        fontSize: '30px',
        fontFamily: 'Isometra',
        color: '#90beff',
        backgroundColor: '#ffffff',
        padding: { x: 30, y: 15 }
        });

        boton.setInteractive({ useHandCursor: true });

        boton.on('pointerover', () => {
            boton.setStyle({
                color: '#ffffff',
                backgroundColor: '#83e5ee'
            });
        });

        boton.on('pointerout', () => {
                boton.setStyle({
                    color: '#000000',
                    backgroundColor: '#ffffff'
                });
        });

        boton.on('pointerdown', () => {
                 this.scene.start('apuestas');
        });

        variablesSingleton.crearIndicadorVida(this, '#ffffff');
    
    }
}