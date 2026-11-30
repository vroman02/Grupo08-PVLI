export default class Creditos extends Phaser.Scene
{
    constructor()
    {
        super({key: 'escena-opciones'});
    }

    preload()
    {
        //Fondo
        this.load.image('FondoOpciones', 'assets/backgrounds/FondoOpciones.png');
    }
    
    create()
    {
        const fondo = this.add.image(480, 270, 'FondoOpciones');
        fondo.setDisplaySize(960, 540);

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

        //esto es para cuando has pulsado, aqui teneis q vincular vuestras escenas @marcos @victor
        boton.on('pointerdown', () => {
                //console.log('Has pulsado JUGAR');
                 this.scene.start('menu-principal');
        });
    }
}