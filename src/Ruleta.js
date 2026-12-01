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

        //Resultado ruleta
        this.resul = 0;

        //Creo array de colores ruleta
        this.colores = this.cache.json.get('colores');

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
                            this.add.rectangle(800, this.scale.height/2 - 50)
                            this.txtres = this.add.text(800, this.scale.height/2 - 50, `${this.resul}`, { fontSize: '30px', fontFamily: 'Isometra', color: '#ffffff' });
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
    
    }
}