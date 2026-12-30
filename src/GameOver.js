//BOTON PARA VOLVER DE VUELTA AL MENU
import { variablesSingleton } from './VariablesGlobales.js';

export default class GameOver extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'game-over' });
    }

    init(data)
    {
        this.jugadorPerdedor = data.jugadorPerdedor;
        this.jugadorGanador = data.jugadorGanador;
    }

    create()
    {
        const fondo = this.add.image(480, 270, 'FondoDerrota');
        fondo.setDisplaySize(960, 540);
        fondo.setDepth(-1);

        const colorPerdedor = '#' + this.jugadorPerdedor.color.toString(16).padStart(6, '0');
        const colorGanador = '#' + this.jugadorGanador.color.toString(16).padStart(6, '0');

        // Mensaje del jugador que ha perdido
        const textoPerdedor = this.add.text(
            480, 200,
            `LA MALDICIÓN TE HA CONSUMIDO\nJUGADOR ${this.jugadorPerdedor.id}`,
            {
                fontSize: '32px',
                fontFamily: 'Isometra',
                color: colorPerdedor,
                align: 'center'
            }
        ).setOrigin(0.5);

        // Mensaje del jugador que ha ganado
        const textoGanador = this.add.text(
            480, 340,
            `HAS CONSEGUIDO ESCAPAR POR LOS PELOS\nJUGADOR ${this.jugadorGanador.id}`,
            {
                fontSize: '28px',
                fontFamily: 'Isometra',
                color: colorGanador,
                align: 'center'
            }
        ).setOrigin(0.5);

        //Boton volver
        this.add.text(800, 500, 'VOLVER AL MENÚ', { fontFamily: 'Isometra', fontSize: '24px',
            backgroundColor: '#ffffff', 
            color: '#000000',
            padding: { x: 10, y: 5 }})
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => {
            variablesSingleton.ModoInfierno = false;
            this.scene.start('menu-principal');
        });


        // Ocultar inicialmente los textos
        textoPerdedor.setAlpha(0);
        textoGanador.setAlpha(0);

        // Fundido del perdedor
        this.tweens.add({
            targets: textoPerdedor,
            alpha: 1,
            duration: 1200,
            delay: 500,
            ease: 'Sine.easeIn'
        });

        // Fundido del ganador
        this.tweens.add({
            targets: textoGanador,
            alpha: 1,
            duration: 1800,
            delay: 1800,
            ease: 'Sine.easeInOut'
        });

        this.cameras.main.fadeIn(1500, 0, 0, 0);
    }
}