import {variablesSingleton} from "./VariablesGlobales.js";

export default class Ruleta_Rusa extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'ruleta-rusa' });
        this.multiplicadorPerdidaVida = 3;
    }

    init()
    {      
        this.apuestaBase = 0;
        this.racha = 0;
        this.multiplicador = 1;
        this.disparando = false;
    }

    create()
    {
        this.anims.create({
            key: 'fondoanimacion',
            frames: this.anims.generateFrameNumbers('fondorule', { start: 0, end: 5 }),
            frameRate: 8, 
            repeat: -1 
        });

        this.fondo = this.add.sprite(this.scale.width / 2, this.scale.height / 2, 'fondo');
        this.fondo.play('fondoanimacion');
        this.fondo.setDisplaySize(this.scale.width, this.scale.height);
        this.fondo.setDepth(-1);


        this.personaje = this.add.image(580, 350, 'personaje-lateral').setFlipX(true);
        this.personaje.setDisplaySize(350, 450);
        this.personaje.setDepth(50);

        variablesSingleton.crearIndicadorVida(this, '#ffffff');

        const KratosAnimu = this.add.image(250, this.scale.height / 2 + 50, 'Kratos');
        KratosAnimu.setDisplaySize(600, 500);

        //kratos aparece y desaparece continuamente
        KratosAnimu.setAlpha(0);

        this.tweens.add({
            targets: KratosAnimu,
            alpha: 1,
            duration: 700,
            hold: 1000,
            yoyo: true,
            repeat: -1,
            repeatDelay: 500,
            ease: 'Sine.easeInOut'
        });


        //Zona de apuesta
        this.textoapuesta = this.add.text(850, 185, String(this.apuestaBase), {
            fontSize: '40px',
            fontFamily: 'Isometra',
            color: '#ff0000',
            padding: { x: 30, y: 15 }
        });
        this.textoapuesta.setOrigin(0.5);

        this.textoApuestaMax = this.add.text(850, 305, 'Máx: ' + this.getApuestaMaxima(), {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: '#ffffff',
            backgroundColor: '#000000aa',
            padding: { x: 10, y: 5 }
        });
        this.textoApuestaMax.setOrigin(0.5);

        const flechaup = this.add.image(850, 125, 'flechaup');
        flechaup.setDisplaySize(75, 75);
        flechaup.setInteractive({ useHandCursor: true });

        flechaup.on('pointerdown', () => {
            if (this.disparando) return; 
            const max = this.getApuestaMaxima();
            if (this.apuestaBase + 5 <= max) this.apuestaBase += 5;
            this.textoapuesta.setText(String(this.apuestaBase));
        });

        flechaup.on('pointerover', () => flechaup.setDisplaySize(100, 100));
        flechaup.on('pointerout', () => flechaup.setDisplaySize(75, 75));

        const flechadown = this.add.image(850, 245, 'flechadown');
        flechadown.setDisplaySize(75, 75);
        flechadown.setInteractive({ useHandCursor: true });

        flechadown.on('pointerdown', () => {
            if (this.disparando) return;
            if (this.apuestaBase - 5 >= 0) this.apuestaBase -= 5;
            this.textoapuesta.setText(String(this.apuestaBase));
        });

        flechadown.on('pointerover', () => flechadown.setDisplaySize(100, 100));
        flechadown.on('pointerout', () => flechadown.setDisplaySize(75, 75));

        //Zona de racha y multiplicador
        this.textoRacha = this.add.text(480, 30, 'Racha: 0', {
            fontSize: '28px',
            fontFamily: 'Isometra',
            color: '#ffffff',
            backgroundColor: '#000000aa',
            padding: { x: 15, y: 5 }
        });
        this.textoRacha.setOrigin(0.5);

        // Solo mostramos el multiplicador, sin texto de riesgo
        this.textoMultiplicador = this.add.text(480, 70, 'Multiplicador: x1.0', {
            fontSize: '15px',
            fontFamily: 'Isometra',
            color: '#ffcc00',
            stroke: '#000000',
            strokeThickness: 4
        });
        this.textoMultiplicador.setOrigin(0.5);

        //Zona de pistola
        this.pistola = this.add.image(370, 300, 'Pistola');
        this.pistola.setDisplaySize(300, 200);

        this.botonDisparar = this.add.text(325, 400, 'DISPARAR', {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: '#9e0101',
            stroke: '#000000',
            strokeThickness: 5,
            padding: { x: 30, y: 15 }
        });
        this.botonDisparar.setOrigin(0.5);
        this.pistola.setInteractive({ useHandCursor: true });

        this.pistola.on('pointerover', () => this.pistola.setScale(this.pistola.scale * 1.1));
        this.pistola.on('pointerout', () => this.pistola.setScale(this.pistola.scale / 1.1));
        this.pistola.on('pointerdown', () => this.jugar());

        //Botón volver
        const boton = this.add.text(900, 500, 'VOLVER', {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });
        boton.setOrigin(0.5);
        boton.setInteractive({ useHandCursor: true });

        boton.on('pointerover', () => boton.setStyle({ color: '#ffffff', backgroundColor: '#2274d7' }));
        boton.on('pointerout', () => boton.setStyle({ color: '#000000', backgroundColor: '#ffffff' }));

        boton.on('pointerdown', () => {
            if (this.disparando) return;
            variablesSingleton.jugadorActual.ruletaRusaBloqueada = true;
            this.scene.start('apuestas');
        });
    }

    jugar()
    {
        if (this.disparando) return;

        if (this.apuestaBase <= 0)
        {
            this.mostrarMensaje("Debes apostar algo para disparar", '#ffaa00');
            return;
        }

        const max = this.getApuestaMaxima();
        if (this.apuestaBase > max)
        {
            this.mostrarMensaje("Apuesta máxima con racha " + this.racha + ": " + max, '#ffaa00');
            return;
        }

        if (variablesSingleton.jugadorActual.esperanzaVida < this.apuestaBase) 
        {
            this.mostrarMensaje("No tienes suficientes años", '#ffaa00');
            return;
        }

        this.disparando = true;
        this.botonDisparar.disableInteractive();

        this.tweens.add({
            targets: this.pistola,
            angle: this.pistola.angle + 360,
            duration: 1000,
            ease: 'Cubic.easeOut',
            onComplete: () => {
                this.determinarResultado();
            }
        });
    }

    determinarResultado()
    {
        //Probabilidad base
        let divisor = 12; 

        // La probabilidad aumenta silenciosamente con cada racha
        let probMuerte = (1 + this.racha) / divisor;
        if (probMuerte > 0.8) probMuerte = 0.8;

        const haMuerto = Math.random() < probMuerte;

        if (haMuerto)
        {
            this.cameras.main.shake(500, 0.08);
            this.cameras.main.flash(300, 255, 0, 0);
            
            // Resta de vida al perder
            variablesSingleton.modificarVida(-this.apuestaBase * this.multiplicadorPerdidaVida);
            this.mostrarMensaje("¡BANG! HAS PERDIDO\n-" + (this.apuestaBase * this.multiplicadorPerdidaVida) + " AÑOS", '#ff0000');

            variablesSingleton.jugadorActual.ruletaRusaBloqueada = true;

            this.time.delayedCall(2500, () => {
                this.scene.start('apuestas');
            });
        }
        else
        {
            const ganancia = Math.round(this.apuestaBase * this.multiplicador);
            variablesSingleton.modificarVida(ganancia);

            this.mostrarMensaje("¡CLICK! TE SALVASTE\n+" + ganancia + " AÑOS", '#00ff00');

            this.racha++;
            this.multiplicador += 0.2; 
            
            this.actualizarUI();

            this.time.delayedCall(1500, () => {
                this.disparando = false;
                this.botonDisparar.setInteractive({ useHandCursor: true });
            });
        }
    }

    actualizarUI()
    {
        this.textoRacha.setText('Racha: ' + this.racha);
        
        this.textoMultiplicador.setText('Multiplicador: x' + this.multiplicador.toFixed(1));

        this.textoApuestaMax.setText('Máx: ' + this.getApuestaMaxima());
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

    getApuestaMaxima()
    {
        // Empieza permitiendo 10 y sube 10 por cada acierto, hasta 100
        return Math.min(100, 10 + this.racha * 10);
    }
}