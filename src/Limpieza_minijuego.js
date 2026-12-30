
import Esponja from "./Limpieza_esponja.js";
import { variablesSingleton } from "./VariablesGlobales.js";

export default class Limpieza_minijuego extends Phaser.Scene 
{
// Nombre de la escena para el SceneManager
    constructor() {
            super({ key: 'limpieza-minigame' });
            this.numeroGrafiti = 0;
            this.grafitisDisponibles = [];
        }

    preload()
    {
        //Temporizador
        if (variablesSingleton.ModoInfierno)
        {
            this.tiempoMaximo = 5;
        }
        else
        {
            this.tiempoMaximo = 10;
        }
        this.tiempoRestante = this.tiempoMaximo;
    }

    create()
    {
        //Elegimos un graffiti al azar y guardamos su clave
        this.NUM_GRAFFITIS = 8;

        //creo una lista nueva cuando se agotan los grafitis
        if (this.grafitisDisponibles.length == 0)
        {
            for (let i = 1; i <= this.NUM_GRAFFITIS; i++)
            {
                this.grafitisDisponibles.push(i);
            }

            Phaser.Utils.Array.Shuffle(this.grafitisDisponibles);
        }

        //saco un grafiti sin repetir
        this.graffitiActual = this.grafitisDisponibles.pop();
        this.claveGraffiti = 'graffiti-' + this.graffitiActual;

        //Imagen del fondo
        const fondo = this.add.image(480, 270, 'pared');
        fondo.setDisplaySize(960, 540);

        //Se crea el grafitti
        const graffiti = this.add.image(this.scale.width/2, this.scale.height/2, this.claveGraffiti);
        graffiti.setDisplaySize(840, 540);

        //Se crea la máscara
        this.mascara = this.add.renderTexture(this.scale.width/2, this.scale.height/2, 960, 540);
        this.mascara.fill(0xffffff);
        this.mascara.render();
        graffiti.enableFilters().filters.external.addMask(this.mascara);
        this.mascara.setVisible(false);

        //duplico el grafiti y lo tiño de naranja
        this.graffitiResaltado = this.add.image(
            graffiti.x,
            graffiti.y,
            this.claveGraffiti
        );

        this.graffitiResaltado.setDisplaySize(840, 540);
        this.graffitiResaltado.setTint(0xff8800).setTintMode(Phaser.TintModes.FILL);
        this.graffitiResaltado.setAlpha(0.5);

        //uso la misma máscara de limpieza
        this.graffitiResaltado.enableFilters().filters.external.addMask(this.mascara);
        this.graffitiResaltado.setVisible(false);

        //tecla para mostrar la suciedad restante
        this.teclaK = this.input.keyboard.addKey('K');

        // Rejilla de puntos donde hay pintura (alfa del grafitti > 0).
        // Se usan los píxeles reales de la imagen para no contar las zonas transparentes.
        const CELDA = 10;
        const textura = this.textures.get(this.claveGraffiti).getSourceImage();
        const izquierda = graffiti.x - graffiti.displayWidth / 2;
        const arriba = graffiti.y - graffiti.displayHeight / 2;
        this.manchas = [];
        for (let y = arriba + CELDA / 2; y < arriba + graffiti.displayHeight; y += CELDA) {
            for (let x = izquierda + CELDA / 2; x < izquierda + graffiti.displayWidth; x += CELDA) {
                const tx = Math.floor((x - izquierda) / graffiti.displayWidth * textura.width);
                const ty = Math.floor((y - arriba) / graffiti.displayHeight * textura.height);
                if (this.textures.getPixelAlpha(tx, ty, this.claveGraffiti) > 0) this.manchas.push({ x, y });
            }
        }
        this.totalManchas = this.manchas.length;
        this.terminado = false;

        this.textoProgreso = this.add.text(30, 75, '0%', { fontSize: '30px', fontFamily: 'Isometra', color: '#ffffff' });

        //Se borra el grafitti
        this.input.on('pointermove', pointer => {
            if (!pointer.isDown || this.terminado) return;
            this.mascara.erase(this.espon).render();

            // Se quitan los puntos que tapa la esponja (misma posición que usa erase())
            const radio = this.espon.displayWidth / 2;
            this.manchas = this.manchas.filter(p =>
                Math.abs(p.x - this.espon.x) > radio || Math.abs(p.y - this.espon.y) > radio);

            const limpio = 1 - this.manchas.length / this.totalManchas;
            this.textoProgreso.setText(`${Math.floor(limpio * 100)}%`);


            // 99.5% y no 100%: nadie llega a cada píxel de los bordes
            if (limpio >= 0.995) 
            {
               
                this.terminado = true;
                this.mascara.clear().render();   // se borra lo que quede
                this.textoProgreso.setText('100%');
                variablesSingleton.modificarVida(5);
                //this.boton.setVisible(true);
                //this.events.emit('limpieza-completa');  // o this.scene.start(...)
            }

             //texto de ayuda para resaltar la suciedad
        this.add.text(30, 510, 'MANTEN K PARA VER LA SUCIEDAD', {
            fontFamily: 'Isometra',
            fontSize: '16px',
            color: '#ffffff'
        }).setOrigin(0, 1).setAlpha(0.7).setDepth(100);

        });

        //Imagen de la esponja
        this.espon = new Esponja(this, 500, 300);
        this.espon.setDisplaySize(100,100);
       

        //Boton volver
        this.boton = this.add.text(825, 480, 'VOLVER', {
            fontSize: '30px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        this.boton.setVisible(false);

        this.boton.setOrigin(0.5);
        this.boton.setInteractive({ useHandCursor: true });

        this.boton.on('pointerover', () => {
            this.boton.setStyle({
                color: '#ffffff',
                backgroundColor: '#2274d7'
            });
        });

        this.boton.on('pointerout', () => {
            this.boton.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        this.boton.on('pointerdown', () => {
            this.scene.start('selector-minigames');
        });

        //Tiempo restante para responder
        this.textoTiempo = this.add.text(855, 95, this.tiempoMaximo, {
            fontFamily: 'Isometra',
            fontSize: '40px',
            color: '#ffffff',
            padding: { x: 22, y: 12 },
            align: 'right',
            wordWrap: { width: 700 }
        });
        this.textoTiempo.setDepth(1);
        this.textoTiempo.setOrigin(0.5);

        this.fondoTiempo = this.add.rectangle(855, 95, 85, 60, 0xff0000);
        this.fondoTiempo.setVisible(false);
        this.fondoTiempo.setDepth(0);

        //Creo reloj
        this.imgContador = this.add.image(850, -30, 'reloj');
        this.imgContador.setDisplaySize(150, 250);
        this.imgContador.setOrigin(0.5, 0);
        this.imgContador.setDepth(2);


        this.iniciarTemporizador();

        //Bool para que el update se haga una sola vez
        this.once = false;

        variablesSingleton.crearIndicadorVida(this, '#ffffff');
    }

    update()
    {
        this.espon.update();

        //muestro el grafiti resaltado mientras pulso K
        if (this.teclaK.isDown && !this.terminado)
        {
            this.graffitiResaltado.setVisible(true);
            console.log("K FUNCIONA");
        }
        else
        {
            this.graffitiResaltado.setVisible(false);
        }

        if (this.terminado && !this.once)
        {
            this.once = true;
            this.numeroGrafiti++;
            if (this.numeroGrafiti < 3)
            {
                this.scene.restart();
            }
            else
            {
                this.numeroGrafiti = 0;
                this.temporizador.remove();
                this.imgContador.setVisible(false);
                this.textoTiempo.setVisible(false);
                if(variablesSingleton.MinijuegosDebug) this.boton.setVisible(true);
                else
                {
                    this.time.delayedCall(500, () => {
                        variablesSingleton.volverAlTablero(this);
                    });
                }
            }
        }
    }

    iniciarTemporizador()
    {
        //Si existe un temporizador se borra antes de crear uno nuevo
        if (this.temporizador) this.temporizador.remove();
        //Reiniciar variables
        this.tiempoRestante = this.tiempoMaximo;
        this.fondoTiempo.setVisible(false);
        this.textoTiempo.setText(String(this.tiempoRestante));
        // Vuelve a negro al empezar
        this.textoTiempo.setColor('#ffffff');

        //Da un tick cada 1s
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
            //Si quedan x segundos se pone en rojo
            if (this.tiempoRestante <= 3) 
            {
                this.textoTiempo.setColor('#ff0000');
            }

        } 
        else 
        {
            //Se acabó el tiempo
            this.textoTiempo.setText("0");
            this.textoTiempo.setColor('#ffFFFF');
            this.fondoTiempo.setVisible(true);
            this.temporizador.remove();
            variablesSingleton.modificarVida(-5);
            if (!this.terminado)
            {
                this.terminado = true;
            }
        }

        //Animación del contador
        this.animacionLatido(this.textoTiempo, 1.2, 1.2, 200);

        //Animación de la imagen del contador
        //this.animacionLatido(this.imgContador, this.escalaOriginalImgX * 1.2, this.escalaOriginalImgY * 1.2, 200);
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


}
