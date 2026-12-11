
import { variablesSingleton } from './VariablesGlobales.js';

export default class OverlayInfierno extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'overlay-infierno' });
    }

    preload()
    {
        this.load.image(
            'fuego-overlay',
            'assets/images/OverlayInfierno.png'
        );
    }

    create()
    {
        const centroX = this.scale.width / 2;
        const centroY = this.scale.height / 2;

        this.fuego = this.add.image(
            centroX,
            centroY,
            'fuego-overlay'
        );

        //fuego ligeramente mas grande que la pantalla
        this.fuego.setDisplaySize(
            this.scale.width * 1.1,
            this.scale.height * 1.1
        );

        //estado inicial segun el modo infierno
        this.fuego.setAlpha(0.15);
        this.fuego.setVisible(variablesSingleton.ModoInfierno);

        //movimiento suave y continuo
        this.tweens.add({
            targets: this.fuego,
            x: centroX + 12,
            y: centroY - 10,
            duration: 1800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        //opacidad entre 15% y 40%
        this.tweens.add({
            targets: this.fuego,
            alpha: 0.4,
            duration: 850,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    update()
    {
        //muestro u oculto el fuego automaticamente
        this.fuego.setVisible(variablesSingleton.ModoInfierno);

        //mantengo el overlay por encima de todas las escenas
        if (variablesSingleton.ModoInfierno)
        {
            this.scene.bringToTop();
        }
    }
}
