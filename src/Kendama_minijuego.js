
import { variablesSingleton } from "./VariablesGlobales.js";

export default class Kendama_minijuego extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'kendama-minigame' });
        this.victoria = false;
        this.derrota = false;
    }

    preload()
    {
        //precargo las imagenes
        this.load.image('kendama', 'assets/minigames/Kendama/KendamaDani.png');
        this.load.image('calle', 'assets/minigames/Kendama/Fondo_Japones.png');
        this.load.image('fondoInfierno', 'assets/minigames/Kendama/infernus.jpg');
        this.load.image('panelVictoria', 'assets/minigames/Kendama/panelVictoria.png');
        this.load.image('imagenContador', 'assets/minigames/Profesor/ConejoReloj.jpg');
        this.load.image('bolaKendama', 'assets/minigames/Kendama/bola.png');
    }

    create()
    {
        //reinicio los estados del minijuego
        this.victoria = false;
        this.derrota = false;
        this.temporizadorIniciado = false;
        this.temporizador = null;
        this.primerLanzamientoSoltado = false;

        //cooldown entre lanzamientos en segundos
        this.cooldownLanzamiento = 0.5;
        this.ultimoLanzamiento = -this.cooldownLanzamiento;

        //configuracion del balanceo en modo infierno
        this.velocidadBalanceo = 4;
        this.inclinacionMaxima = 14;

        //establezco el tiempo segun la dificultad (en segundos tmb)
        if (variablesSingleton.ModoInfierno)
        {
            this.tiempoMaximo = 9;
        }
        else
        {
            this.tiempoMaximo = 12;
        }

        this.tiempoRestante = this.tiempoMaximo;

        //CONSTANTES
        const RADIO_BOLA = 40;
        const VELOCIDAD_BOLA = -600;
        const GRAVEDAD = 550;

        //selecciono el fondo segun el modo de juego
        let imagenFondo = 'calle';

        if (variablesSingleton.ModoInfierno)
        {
            imagenFondo = 'fondoInfierno';
        }

        const fondo = this.add.image(480, 270, imagenFondo);
        fondo.setDisplaySize(960, 540);

        //imagen del kendama
        this.kendama = this.add.image(450, 340, 'kendama');
        this.kendama.setDisplaySize(300, 450);

        //datos para el balanceo
        this.centroGiroX = 450;
        this.centroGiroY = 450;
        this.anguloKendama = 0;
        this.tiempoBalanceo = 0;

        //limites del mundo
        this.physics.world.setBounds(0, 0, this.scale.width, this.scale.height);


        this.bola = this.add.sprite(650, 475, 'bolaKendama');
        this.bola.setDisplaySize(100, 100);

        //agujero de la bola
        this.agujero = this.add.circle(650, 445, 12, 0x000000);

        //añado fisicas a la bola
        this.physics.add.existing(this.bola);

        this.bola.body.setBounce(0.6);
        this.bola.body.setCollideWorldBounds(true);
        this.bola.body.setCircle(RADIO_BOLA);

        //gravedad
        this.physics.world.gravity.y = GRAVEDAD;

        //inicio la bola sin movimiento
        this.bola.body.setVelocity(0, 0);
        this.bola.body.setAllowGravity(false);

        //al pulsar lanzo la bola
        this.input.on('pointerdown', () => {

            if (this.victoria || this.derrota)
            {
                return;
            }

            //compruebo si ha pasado el cooldown en segundos
            if (this.time.now / 1000 - this.ultimoLanzamiento < this.cooldownLanzamiento)
            {
                return;
            }

            //guardo el instante del ultimo lanzamiento en segundos
            this.ultimoLanzamiento = this.time.now / 1000;

            //inicio el contador en el primer lanzamiento
            if (!this.temporizadorIniciado)
            {
                this.temporizadorIniciado = true;
                this.iniciarTemporizador();
            }

            this.bola.body.setAllowGravity(true);
            this.bola.body.setVelocityY(VELOCIDAD_BOLA);
        });

        //compruebo cuando se suelta el raton
        this.input.on('pointerup', () => {

            if (this.temporizadorIniciado)
            {
                this.primerLanzamientoSoltado = true;
            }
        });

        //movimiento horizontal de la bola
        this.input.on('pointermove', (pointer) => {

            if (this.victoria || this.derrota)
            {
                return;
            }

            if (!this.primerLanzamientoSoltado)
            {
                return;
            }

            if (pointer.isDown)
            {
                this.bola.body.setVelocityX((pointer.x - this.bola.x) * 3);
            }
        });

        //creo los colliders del palo
        this.collidersPalo = [];

        if (variablesSingleton.ModoInfierno)
        {
            //divido el palo en segmentos para simular su inclinacion
            for (let i = 0; i < 18; i++)
            {
                const segmento = this.add.rectangle(
                    450,
                    195 + i * 20,
                    20,
                    22,
                    0x00ff00,
                    0.3
                );

                this.physics.add.existing(segmento, true);
                this.physics.add.collider(this.bola, segmento);

                this.collidersPalo.push(segmento);
            }
        }
        else
        {
            //collider original en modo normal
            this.palo = this.add.rectangle(
                450, 450,
                20, 510,
                0x00ff00, 0.3
            );

            this.physics.add.existing(this.palo, true);
            this.physics.add.collider(this.bola, this.palo);
        }

        //zona de captura
        this.zonaCaptura = this.add.circle(
            450, 170,
            12,
            0xff0000,
            0.5
        );

        this.physics.add.existing(this.zonaCaptura, true);

        //cuerda
        this.cuerda = this.add.graphics();

        //fisicas del agujero
        this.physics.add.existing(this.agujero);

        this.agujero.body.setAllowGravity(false);
        this.agujero.body.setImmovable(true);

        //boton volver
        const boton = this.add.text(825, 480, 'VOLVER', {
            fontSize: '30px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        boton.setOrigin(0.5);
        boton.setInteractive({ useHandCursor: true });
        boton.setVisible(false);

        boton.on('pointerover', () => {
            boton.setStyle({
                color: '#ffffff',
                backgroundColor: '#2274d7'
            });
        });

        boton.on('pointerout', () => {
            boton.setStyle({
                color: '#000000', backgroundColor: '#ffffff'
            });
        });

        boton.on('pointerdown', () => {
            this.victoria = false;
            this.derrota = false;
            this.scene.start('selector-minigames');
        });

        //compruebo si el agujero toca la zona de captura
        this.physics.add.overlap(
            this.agujero,
            this.zonaCaptura,
            () => {

                if (this.victoria || this.derrota)
                {
                    return;
                }

                variablesSingleton.modificarVida(10);
                this.victoria = true;

                //detengo el temporizador
                if (this.temporizador)
                {
                    this.temporizador.remove();
                }

                //detengo la bola
                this.bola.body.setVelocity(0, 0);
                this.bola.body.setAllowGravity(false);

                //oculto el contador al ganar
                this.textoTiempo.setVisible(false);
                this.imgContador.setVisible(false);

                //boton.setVisible(true);
                if(variablesSingleton.MinijuegosDebug) boton.setVisible(true);
                else
                {
                    this.time.delayedCall(500, () => {
                        variablesSingleton.volverAlTablero(this);
                    });
                }

                console.log("¡Enceste!");
            }
        );

        this.botonVolver = boton;

        //contador del minijuego de limpieza
        this.textoTiempo = this.add.text(820, 0, String(this.tiempoMaximo), {
            fontFamily: 'Isometra',
            fontSize: '40px',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 70, y: 15 },
            align: 'right',
            wordWrap: { width: 700 }
        });

        this.textoTiempo.setDepth(10);

        //imagen del reloj
        this.imgContador = this.add.image(830, 17, 'imagenContador');
        this.imgContador.setDisplaySize(40, 45);
        this.imgContador.setOrigin(0, 0);
        this.imgContador.setDepth(11);

        this.escalaOriginalImgX = this.imgContador.scaleX;
        this.escalaOriginalImgY = this.imgContador.scaleY;

        variablesSingleton.crearIndicadorVida(this, '#ffffff');
    }

    iniciarTemporizador()
    {
        if (this.temporizador)
        {
            this.temporizador.remove();
        }

        this.tiempoRestante = this.tiempoMaximo;

        this.textoTiempo.setText(String(this.tiempoRestante));
        this.textoTiempo.setColor('#000000');
        this.textoTiempo.setBackgroundColor('#ffffff');

        this.temporizador = this.time.addEvent({
            delay: 1000,
            callback: this.tickTiempo,
            callbackScope: this,
            loop: true
        });
    }

    tickTiempo()
    {
        this.tiempoRestante--;

        if (this.tiempoRestante > 0)
        {
            this.textoTiempo.setText(String(this.tiempoRestante));

            if (this.tiempoRestante <= 3)
            {
                this.textoTiempo.setColor('#ff0000');
            }
        }
        else
        {
            this.textoTiempo.setText("0");
            this.textoTiempo.setColor('#ffffff');
            this.textoTiempo.setBackgroundColor('#ff0000');

            this.temporizador.remove();

            if (!this.victoria)
            {
                variablesSingleton.modificarVida(-15);
                this.derrota = true;

                //detengo la bola
                this.bola.body.setVelocity(0, 0);
                this.bola.body.setAllowGravity(false);
                this.bola.body.setEnable(false);

                //desactivo el agujero
                this.agujero.body.setEnable(false);

                //this.botonVolver.setVisible(true);
                if(variablesSingleton.MinijuegosDebug) this.botonVolver.setVisible(true);
                else
                {
                    this.time.delayedCall(500, () => {
                        variablesSingleton.volverAlTablero(this);
                    });
                }
            }
        }

        this.animacionLatido(this.textoTiempo, 1.2, 1.2, 200);

        this.animacionLatido(
            this.imgContador,
            this.escalaOriginalImgX * 1.2,
            this.escalaOriginalImgY * 1.2,
            200
        );
    }

    animacionLatido(objeto, escalaX, escalaY, duracion)
    {
        this.tweens.add({
            targets: objeto,
            scaleX: escalaX,
            scaleY: escalaY,
            duration: duracion,
            yoyo: true,
            ease: 'Sine.easeInOut'
        });
    }

    update(time, delta)
    {
        const BORDE_BOLA = -30;

        //actualizo la posicion del agujero
        this.agujero.setPosition(this.bola.x, this.bola.y - BORDE_BOLA);

        //actualizo el cuerpo fisico del agujero
        this.agujero.body.updateFromGameObject();

        //posicion original de la cuerda
        let cuerdaX = 450;
        let cuerdaY = 290;

        //balanceo solamente en modo infierno
        if (variablesSingleton.ModoInfierno)
        {
            //solo se balancea mientras se esta jugando
            if (!this.victoria && !this.derrota)
            {
                this.tiempoBalanceo += delta;

                //calculo un movimiento suave usando segundos
                this.anguloKendama = Math.sin(
                    this.tiempoBalanceo / 1000 * this.velocidadBalanceo
                ) * this.inclinacionMaxima;
            }

            //convierto el angulo a radianes
            const angulo = Phaser.Math.DegToRad(this.anguloKendama);

            const seno = Math.sin(angulo);
            const coseno = Math.cos(angulo);

            //giro la imagen alrededor de la parte inferior
            const distanciaImagen = 340 - this.centroGiroY;

            this.kendama.x = this.centroGiroX - distanciaImagen * seno;
            this.kendama.y = this.centroGiroY + distanciaImagen * coseno;
            this.kendama.setRotation(angulo);

            //muevo los segmentos del collider
            for (let i = 0; i < this.collidersPalo.length; i++)
            {
                const segmento = this.collidersPalo[i];

                const distancia = 195 + i * 20 - this.centroGiroY;

                const nuevaX = this.centroGiroX - distancia * seno;
                const nuevaY = this.centroGiroY + distancia * coseno;

                segmento.setPosition(nuevaX, nuevaY);

                //sincronizo el cuerpo fisico con el objeto
                segmento.body.updateFromGameObject();
            }

            //muevo la punta de captura
            const distanciaPunta = 170 - this.centroGiroY;

            const puntaX = this.centroGiroX - distanciaPunta * seno;
            const puntaY = this.centroGiroY + distanciaPunta * coseno;

            this.zonaCaptura.setPosition(puntaX, puntaY);

            //sincronizo las fisicas de la punta
            this.zonaCaptura.body.updateFromGameObject();

            //muevo el origen de la cuerda
            const distanciaCuerda = 290 - this.centroGiroY;

            cuerdaX = this.centroGiroX - distanciaCuerda * seno;
            cuerdaY = this.centroGiroY + distanciaCuerda * coseno;
        }

        //dibujo la cuerda
        this.cuerda.clear();
        this.cuerda.lineStyle(4, 0xffffff);
        this.cuerda.lineBetween(cuerdaX, cuerdaY, this.bola.x, this.bola.y);
    }

    mostrarPanelVictoria()
    {
        //metodo antiguo que ya no se utiliza
        const panel = this.add.image(
            this.scale.width / 2,
            this.scale.height / 2,
            'panelVictoria'
        );

        panel.setDepth(100);
        panel.setScale(0.4);

        const botonMenu = this.add.text(
            this.scale.width / 2,
            this.scale.height / 2 + 60,
            'VOLVER AL MENÚ',
            {
                fontFamily: 'Isometra',
                fontSize: '32px',
                color: '#030303',
                backgroundColor: '#ccff00',
                padding: { x: 20, y: 12 }
            }
        );

        botonMenu.setOrigin(0.5);
        botonMenu.setScale(0.9);
        botonMenu.setDepth(101);
        botonMenu.setInteractive({ useHandCursor: true });

        botonMenu.on('pointerdown', () => {
            this.bola.body.setVelocity(0, 0);
            this.bola.body.setAllowGravity(false);
            this.victoria = false;
            this.scene.start('menu-principal');
        });
    }
}
