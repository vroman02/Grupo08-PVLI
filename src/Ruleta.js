import {variablesSingleton} from "./VariablesGlobales.js";
//VariablesGlobales.crearIndicadorVida(this, '#ffffff');
export default class Ruleta extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'ruleta' });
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

        const KratosAnimu = this.add.image(this.scale.width / 2, this.scale.height / 2 + 50, 'Kratos');
        KratosAnimu.setDisplaySize(600, 500);
        KratosAnimu.setDepth(10);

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

        //Texto apuesta
        this.apuesta = 0;
        this.textoapuesta = this.add.text(150, 185, String(this.apuesta), {
        fontSize: '40px',
        fontFamily: 'Isometra',
        color: '#ff0000',
        padding: { x: 30, y: 15 }
        });
        this.textoapuesta.setOrigin(0.5);

        //Flecha arriba
        const flechaup = this.add.image(150, 125, 'flechaup');
        flechaup.setDisplaySize(75, 75);
        flechaup.setInteractive({ useHandCursor: true });

        flechaup.on('pointerdown', () => {
            if (this.girando) return;
            if (this.apuesta + 5 <= 100)
            {
                this.apuesta += 5;
            }
            this.textoapuesta.setText(String(this.apuesta));
        });

         flechaup.on('pointerover', () => {
            flechaup.setDisplaySize(100, 100);
        });

         flechaup.on('pointerout', () => {
            flechaup.setDisplaySize(75, 75);
        });

        //Flecha abajo
        const flechadown = this.add.image(150, 245, 'flechadown');
        flechadown.setDisplaySize(75, 75);
        flechadown.setInteractive({ useHandCursor: true });

        flechadown.on('pointerdown', () => {
            if (this.girando) return;

            if (this.apuesta - 5 >= 0)
            {
                this.apuesta -= 5;
            }
            this.textoapuesta.setText(String(this.apuesta));
        });

         flechadown.on('pointerover', () => {
            flechadown.setDisplaySize(100, 100);
        });

         flechadown.on('pointerout', () => {
            flechadown.setDisplaySize(75, 75);
        });

        this.seleccion = null;

        //Boton negro
        const botonnegro = this.add.image(150, 320, 'negro');
        botonnegro.setDisplaySize(100, 75);
        botonnegro.setInteractive({ useHandCursor: true });

        botonnegro.on('pointerdown', () => {
            if (this.girando) return;
            this.seleccion = 'negro';
            botonnegro.setTint(0xffff00);
            botonrojo.clearTint();
            botonrojo.setDisplaySize(100, 75);
            botonverde.clearTint();
            botonverde.setDisplaySize(100, 75);
        });

         botonnegro.on('pointerover', () => {
            if (this.seleccion != 'negro') 
            {
                botonnegro.setDisplaySize(125, 100);
            }
        });

         botonnegro.on('pointerout', () => {
            if (this.seleccion != 'negro') 
            {
                botonnegro.setDisplaySize(100, 75);
            }
        });

        //Boton rojo
        const botonrojo = this.add.image(150, 400, 'rojo');
        botonrojo.setDisplaySize(100, 75);
        botonrojo.setInteractive({ useHandCursor: true });

        botonrojo.on('pointerdown', () => {
            if (this.girando) return;
            this.seleccion = 'rojo';
            botonrojo.setTint(0xffff00);
            botonnegro.clearTint();
            botonnegro.setDisplaySize(100, 75);
            botonverde.clearTint();
            botonverde.setDisplaySize(100, 75);
        });

         botonrojo.on('pointerover', () => {
            if (this.seleccion != 'rojo')
            {
                botonrojo.setDisplaySize(125, 100);
            }
        });

         botonrojo.on('pointerout', () => {
            if (this.seleccion != 'rojo')
            {
                botonrojo.setDisplaySize(100, 75);
            }
        });

        //Boton verde
        const botonverde = this.add.image(150, 480, 'verde');
        botonverde.setDisplaySize(100, 75);
        botonverde.setInteractive({ useHandCursor: true });

        botonverde.on('pointerdown', () => {
            if (this.girando) return;
            this.seleccion = 'verde';
            botonverde.setTint(0xffff00);
            botonnegro.clearTint();
            botonnegro.setDisplaySize(100, 75);
            botonrojo.clearTint();
            botonrojo.setDisplaySize(100, 75);
        });

         botonverde.on('pointerover', () => {
            if (this.seleccion != 'verde')
            {
                botonverde.setDisplaySize(125, 100);
            }

        });

         botonverde.on('pointerout', () => {
            if (this.seleccion != 'verde')
            {
                botonverde.setDisplaySize(100, 75);
            }
        });

        this.girando = false;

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

            if (this.girando) return;

            if (this.apuesta <= 0)
            {
                this.mostrarMensaje("Debes apostar algo para apostar", '#ffaa00');
                return;
            }

            if (variablesSingleton.jugadorActual.esperanzaVida < this.apuesta) 
            {
                this.mostrarMensaje("No tienes suficientes años", '#ffaa00');
                return;
            }

            if (this.seleccion == null)
            {
                this.mostrarMensaje("Debes seleccionar algo para apostar", '#ffaa00');
                return;
            }
    
            //reproduzco el sonido de la rule
            this.sound.play('sonido-rule', { volume: variablesSingleton.VolumenEfectos });

            this.girando = true;
            variablesSingleton.modificarVida(-this.apuesta);

            if (this.txtres) {
                this.txtres.destroy();
            }

            if (this.recuadro) {
                this.recuadro.destroy();
            }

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
                            const sector = 360 / 37;
                            const angulo = Phaser.Math.Wrap(-this.ruleta.angle, 0, 360);
                            this.resul = Math.round(angulo / sector) % 37;
                            this.color = this.colores[this.resul];
                            this.recuadro = this.add.rectangle(830, this.scale.height/2 - 33, 100, 90, coloresHex[this.color]);
                            this.txtres = this.add.text(830, this.scale.height/2 - 33, `${this.resul}`, { fontSize: '40px', fontFamily: 'Isometra', color: '#ffffff'}).setOrigin(0.5);
                            if (this.color == this.seleccion)
                            {
                                if(this.color == 'verde')
                                {
                                    this.mult = 37;
                                }
                                else
                                {
                                    this.mult = 2;
                                }
                                variablesSingleton.modificarVida(this.apuesta * this.mult);

                                // Fondo del multiplicador
                                const fondoMult = this.add.rectangle(this.scale.width/2, this.scale.height/2, this.scale.width, this.scale.height, coloresHex[this.color]);
                                fondoMult.setAlpha(0.7);
                                fondoMult.setDepth(10);

                                // Texto del multiplicador
                                const textoMult = this.add.text(
                                    this.scale.width/2,
                                    this.scale.height/2,
                                    'X' + this.mult,
                                    {
                                        fontSize: '100px',
                                        fontFamily: 'Isometra',
                                        color: '#ffffff',
                                        fontStyle: 'bold'
                                    }
                                ).setOrigin(0.5).setDepth(11);

                                this.tweens.add({
                                    targets: [fondoMult, textoMult],
                                    scale: 1,
                                    duration: 300,
                                    ease: 'Back.Out',
                                    onComplete: () => {
                                        this.time.delayedCall(600, () => {
                                            this.tweens.add({
                                                targets: [fondoMult, textoMult],
                                                alpha: 0,
                                                duration: 300,
                                                onComplete: () => {
                                                    fondoMult.destroy();
                                                    textoMult.destroy();
                                                }
                                            });
                                        });
                                    }
                                });
                            }
                            this.girando = false;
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
            if (this.girando) return;
            variablesSingleton.jugadorActual.ruletaBloqueada = true;
            this.scene.start('apuestas');
        });

        variablesSingleton.crearIndicadorVida(this, '#ffffff');
    
    }

    jugar()
    {
        if (this.girando) return;

        if (this.apuesta <= 0)
        {
            this.mostrarMensaje("Debes apostar algo para disparar", '#ffaa00');
            return;
        }

        if (variablesSingleton.jugadorActual.esperanzaVida < this.apuesta) 
        {
            this.mostrarMensaje("No tienes suficientes años", '#ffaa00');
            return;
        }
    }

    mostrarMensaje(texto, color)
    {
        const msg = this.add.text(this.scale.width / 2, this.scale.height / 2, texto, {
            fontSize: '35px',
            fontFamily: 'Isometra',
            color: color,
            backgroundColor: '#000000cc',
            padding: { x: 30, y: 15 },
            align: 'center'
        })
        msg.setOrigin(0.5);
        msg.setDepth(100);

        this.tweens.add({
            targets: msg,
            scale: { from: 0.5, to: 1 },
            duration: 300,
            ease: 'Back.easeOut'
        });

        this.time.delayedCall(2000, () => {
            this.tweens.add({
                targets: msg,
                alpha: 0,
                duration: 300,
                onComplete: () => msg.destroy()
            });
        });
    }
}