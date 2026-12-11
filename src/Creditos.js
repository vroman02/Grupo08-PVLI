export default class Creditos extends Phaser.Scene
{
    constructor()
    {
        super({key : 'escena-creditos'});
    }

    preload()
    {
        this.load.image('FondoPirata', 'assets/menu/FondoJapones.png');
        this.load.image('MarcosTedin', 'assets/creditos/MarcosTedin.png');
        this.load.image('MarcosSolano', 'assets/creditos/MarcosSolano.png');
        this.load.image('Dani', 'assets/creditos/Dani.png');
        this.load.image('Victor', 'assets/creditos/Victor.jpg');
    }
    
    create()
    {
        const fondo = this.add.image(480, 270, 'FondoPirata');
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

        this.imagenMarcosTedin = this.add.image(150, 250, 'MarcosTedin');
        this.imagenMarcosTedin.setDisplaySize(150, 150);
        this.textoMarcosTedin = this.add.text(150, 375, 'Marcos Tedín Cueto', {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 10, y: 10 },
            align: 'center',
            wordWrap: { width: 200 }
        });
        this.textoMarcosTedin.setOrigin(0.5);

        this.imagenMarcosSolano = this.add.image(370, 250, 'MarcosSolano');
        this.imagenMarcosSolano.setDisplaySize(150, 150);
        this.textoMarcosSolano = this.add.text(370, 375, 'Marcos Solano Pascual', {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 10, y: 10 },
            align: 'center',
            wordWrap: { width: 200 }
        });
        this.textoMarcosSolano.setOrigin(0.5);

        this.imagenDani = this.add.image(590, 250, 'Dani');
        this.imagenDani.setDisplaySize(150, 150);
        this.textoDani = this.add.text(590, 375, 'Daniel García Andrés', {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 10, y: 10 },
            align: 'center',
            wordWrap: { width: 200 }
        });
        this.textoDani.setOrigin(0.5);

        this.imagenVictor = this.add.image(810, 250, 'Victor');
        this.imagenVictor.setDisplaySize(150, 150);
        this.textoVictor = this.add.text(810, 375, 'Víctor Román Román', {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 10, y: 10 },
            align: 'center',
            wordWrap: { width: 200 }
        });
        this.textoVictor.setOrigin(0.5);

        //Botón volver
        let boton = this.add.text(750, 475, 'VOLVER', {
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
                 this.scene.start('menu-principal');
        });
    }
}