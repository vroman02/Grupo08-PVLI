import Pez_pesca from "./Pez_pesca.js";
import { variablesSingleton } from "./VariablesGlobales.js";

export default class Pesca_minijuego extends Phaser.Scene 
{
// Nombre de la escena para el SceneManager
    constructor() {
            super({ key: 'pesca-minigame' });
        }


     preload()
    {
        this.load.image('pez', 'assets/minigames/Pesca/koi_imbecil.png');
        this.load.image('salpicar', 'assets/minigames/Pesca/Salpicadura.png');
        this.load.image('barco', 'assets/minigames/Pesca/barco.png');
        this.load.image('cania', 'assets/minigames/Pesca/individual.png');
        this.load.image('medidorvacio', 'assets/minigames/Pesca/Medidor_vacio.png');
        this.load.image('medidor1', 'assets/minigames/Pesca/Medidor1.png');
        this.load.image('medidor2', 'assets/minigames/Pesca/Medidor2.png');
        this.load.image('medidor3', 'assets/minigames/Pesca/Medidor3.png');
        this.load.image('fallo', 'assets/minigames/Pesca/Miss.png');
        this.load.image('vida', 'assets/CorazonTemp.png');
        this.load.image('Mira', 'assets/minigames/Shooter/mira.png');
        this.load.image('viñetaDaño', 'assets/minigames/Shooter/Viñeta.png');
        this.load.spritesheet('AnimacionCaña', 'assets/minigames/Pesca/AnimacionCaña.png', {frameWidth: 400, frameHeight: 400});
    }

    create(){

        this.fase = 0;
        this.fallos = 0;
        if (variablesSingleton.ModoInfierno)
        {
            this.maxfallos = 1;
        }
        else
        {
            this.maxfallos = 3;
        }
        this.peznt = false;

        

        //Crear fondo
        const fondo = this.add.image(480, 270, 'barco');
        fondo.setDisplaySize(960, 540);

        this.textures.get('barco').setFilter(Phaser.Textures.FilterMode.LINEAR);

        //Crear medidores
        this.medidorfasevacio = this.add.image(60, 250, 'medidorvacio');
        this.medidorfasevacio.setDisplaySize(100, 300);

        this.medidorfase1 = this.add.image(60, 250, 'medidor1');
        this.medidorfase1.setDisplaySize(100, 300);
        this.medidorfase1.setVisible(false);

        this.medidorfase2 = this.add.image(60, 250, 'medidor2');
        this.medidorfase2.setDisplaySize(100, 300);
        this.medidorfase2.setVisible(false);

        this.medidorfase3 = this.add.image(70, 250, 'medidor3');
        this.medidorfase3.setDisplaySize(100, 300);
        this.medidorfase3.setVisible(false);

        //Crear Mira
        this.mira = this.add.image(550, 310, 'Mira');
        this.mira.setDisplaySize(100, 100).setOrigin(0.5).setDepth(2);

        //Crear Vidas
        this.vidas = [];
        this.pos = 0;
        for (let i = 0; i < this.maxfallos; i++)
        {
            this.vidas.push(this.add.image(900 + this.pos, 60, 'vida').setDisplaySize(100, 100).setDepth(1));
            this.pos-= 100;
        }


        
        //Crear pez
        this.pez = new Pez_pesca(this, 100, 300)
        this.pez.setDisplaySize(170, 200);
        this.pez.setAlpha(0.75);

        //Caña animada
        this.cana = this.add.sprite(450, 270, 'AnimacionCaña');
        this.cana.setDisplaySize(360, 750);
        this.cana.setDepth(2);

        //Crear la animación de la caña
        if (!this.anims.exists('animar_cana')) 
        {
            this.anims.create({
                key: 'animar_cana',
                frames: this.anims.generateFrameNumbers('AnimacionCaña', { start: 0, end: 7 }),
                frameRate: 10,
                repeat: 0
            });
        }



        //Boton volver
        this.boton = this.add.text(825, 480, 'VOLVER', {
            fontSize: '30px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        this.boton.setOrigin(0.5);
        this.boton.setInteractive({ useHandCursor: true });

        this.boton.setVisible(false);

        this.boton.on('pointerover', () => {
            this.boton.setStyle({
                color: '#ffffff',
                backgroundColor: '#2274d7'
            });
        });

        this.boton.on('pointerout', () => {
            this.boton.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        this.boton.on('pointerdown', () => {
            this.scene.start('selector-minigames');
        });


        //Boton pescar
        const sedal = this.add.text(475, 500, 'PESCAR', {
            fontSize: '30px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 15, y: 10 }
        });

        sedal.setOrigin(0.5);
        sedal.setDepth(50);
        sedal.setInteractive({ useHandCursor: true });

        sedal.on('pointerover', () => {
            sedal.setStyle({
                color: '#ffffff',
                backgroundColor: '#da0000'
            });
        });

        sedal.on('pointerout', () => {
            sedal.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        sedal.on('pointerdown', () => {
            if (this.fase < 3 && this.fallos < this.maxfallos)
            {
                this.cana.play('animar_cana');

                if (this.pez.x < 600 && this.pez.x > 500)
                {
                    this.fase++;
                    variablesSingleton.modificarVida(5);
                }
                else
                {
                    if (this.fase > 0)
                    {
                        this.fase--;
                    }
                    if (this.fallos != this.maxfallos - 1)
                    {
                        //Crear alerta de fallo
                        const alerta = this.add.image(this.pez.x, this.pez.y, 'fallo')
                        alerta.setDisplaySize(200, 200);
                        alerta.setDepth(3);
                        this.tweens.add({
                            targets: alerta,
                            scale: alerta.scale * 1.3,
                            duration: 250,
                            ease: 'Back.easeOut',
                            onComplete: () => {
                                this.tweens.add({
                                    targets: alerta,
                                    alpha: 0,
                                    duration: 200,
                                    delay: 300,
                                    onComplete: () => {
                                        alerta.destroy();
                                    }
                                });
                            }
                        });
       
                    }
                    this.fallos++;
                    let vida = this.vidas.pop();

                    this.tweens.add({
                        targets: vida,
                        scale: vida.scale * 1.3,
                        duration: 200,
                        ease: 'Back.easeOut',
                        onComplete: () => {
                            vida.destroy();
                        }
                    });
                    variablesSingleton.modificarVida(-5);
                    
                }
            }
            
        });

        variablesSingleton.crearIndicadorVida(this, '#000000');
    }

    update(t, dt)
    {
        if (this.pez && this.fase < 3 && this.fallos < this.maxfallos)
        {
            this.pez.update(t, dt);
        }
        if (this.fase == 0)
        {
            this.medidorfasevacio.setVisible(true);
            this.medidorfase1.setVisible(false);
        }
        else if (this.fase == 1)
        {
            this.medidorfasevacio.setVisible(false);
            this.medidorfase1.setVisible(true);
            this.medidorfase2.setVisible(false);
        }
        else if (this.fase == 2)
        {
            this.medidorfase1.setVisible(false);
            this.medidorfase2.setVisible(true);
            this.medidorfase3.setVisible(false);
        }
       else if (this.fase == 3 && !this.peznt)
        {
            this.peznt = true;

            this.medidorfase2.setVisible(false);
            this.medidorfase3.setVisible(true);
            this.mira.setVisible(false);

            // Animación del pez al ser pescado
            this.tweens.add({
                targets: this.pez,
                x: this.pez.x + 30,
                y: this.pez.y - 120,
                angle: -20,
                scaleX: this.pez.scaleX * 0.5,
                scaleY: this.pez.scaleY * 0.5,
                alpha: 0,
                duration: 800,
                ease: 'Back.easeIn',
                onComplete: () => {
                    this.pez.setVisible(false);

                    if (variablesSingleton.MinijuegosDebug)
                    {
                        this.boton.setVisible(true);
                    }
                    else
                    {
                        variablesSingleton.volverAlTablero(this);
                    }
                }
            });
        }
        if (this.fallos == this.maxfallos && !this.peznt)
        {
            this.pez.setVisible(false);
            const salpicadura = this.add.image(this.pez.x, this.pez.y + 20, 'salpicar');
            salpicadura.setDisplaySize(200, 100);
            salpicadura.setDepth(1);
            this.peznt = true;
            if(variablesSingleton.MinijuegosDebug) this.boton.setVisible(true);
            else
            {
                this.time.delayedCall(500, () => {
                    variablesSingleton.volverAlTablero(this);
                });
            }
            this.mira.setVisible(false);
        }
        
    }

}