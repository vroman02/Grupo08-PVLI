export default class Leyenda
{
    constructor(escena)
    {
        this.escena = escena;

        //creo el recuadro de la leyenda
        this.texto = escena.add.text(0, 0, '', {
            fontFamily: 'Isometra',
            fontSize: '16px',
            color: '#ffffff',
            backgroundColor: '#241b18',
            padding: { x: 12, y: 8 },
            wordWrap: { width: 220 }
        });

        this.texto.setDepth(1000);
        this.texto.setVisible(false);
    }

    agregar(objeto, descripcion)
    {
        let temporizador;

        //espero 200 milisegundos antes de mostrar la leyenda
        objeto.on('pointerover', () => {
            temporizador = this.escena.time.delayedCall(200, () => {
                this.texto.setText(descripcion);
                this.texto.setVisible(true);
                this.mover(this.escena.input.activePointer);
            });
        });

        //la leyenda sigue al ratón
        objeto.on('pointermove', (pointer) => {
            if (this.texto.visible) this.mover(pointer);
        });

        //oculto la leyenda al salir del objeto
        objeto.on('pointerout', () => {
            if (temporizador) temporizador.remove();
            this.ocultar();
        });

        //oculto la leyenda al pulsar el objeto
        objeto.on('pointerdown', () => {
            if (temporizador) temporizador.remove();
            this.ocultar();
        });
    }

    mover(pointer)
    {
        //evito que la leyenda se salga de la pantalla
        const x = Phaser.Math.Clamp(
            pointer.x + 15,
            0,
            this.escena.scale.width - this.texto.width
        );

        const y = Phaser.Math.Clamp(
            pointer.y + 15,
            0,
            this.escena.scale.height - this.texto.height
        );

        this.texto.setPosition(x, y);
    }

    ocultar()
    {
        this.texto.setVisible(false);
    }
}