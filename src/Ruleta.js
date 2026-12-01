export default class Ruleta extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'ruleta' });
    }

    preload()
    {
        this.load.image('ruleta', 'assets/apuestas/Ruleta.png');
        this.load.spritesheet('fondorule', 'assets/backgrounds/FondoRule.png', {
        frameWidth: 256,
        frameHeight: 256
        });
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
        this.ruleta = this.add.image(this.scale.width/2, this.scale.height/2, 'ruleta')
        this.ruleta.setDisplaySize(350, 350);

        //Botón girar
        const spin = this.add.text(this.scale.width/2, 480, 'SPIN', {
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
            const vel = Phaser.Math.Between(500, 1500);
            const vueltas = Phaser.Math.Between(1, 4);
            this.tweens.add({
                targets: this.ruleta,
                angle: 360,
                duration: vel,
                repeat: vueltas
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