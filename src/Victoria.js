export default class Victoria extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'escena-victoria' });
    }

    init(data)
    {
        this.jugadorGanador = data.jugadorGanador;
    }

    create()
    {
        const fondo = this.add.image(480, 270, 'FondoVictoria');
        fondo.setDisplaySize(960, 540);
        fondo.setDepth(-1);

        const colorGanador = '#' +
            this.jugadorGanador.color.toString(16).padStart(6, '0');

        const textoVictoria = this.add.text(
            480, 270,
            `¡HAS CONSEGUIDO ESCAPAR!\nJUGADOR ${this.jugadorGanador.id}`,
            {
                fontSize: '40px',
                fontFamily: 'Isometra',
                color: colorGanador,
                align: 'center'
            }
        ).setOrigin(0.5).setAlpha(0).setScale(0.7);

        this.cameras.main.fadeIn(1200, 0, 0, 0);

        this.tweens.add({
            targets: textoVictoria,
            alpha: 1,
            scale: 1,
            duration: 1500,
            ease: 'Back.Out'
        });
    }
}