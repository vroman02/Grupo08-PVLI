import pregunta from './pregunta.js';
import {variablesSingleton} from "./VariablesGlobales.js";

export default class Profesor_minijuego extends Phaser.Scene 
{
// Nombre de la escena para el SceneManager
    constructor() 
    {
        super({ key: 'profesor-minigame' });

        this.fallosMaximos = 5;

        //Contador de fallos
        this.fallosActuales = 0;

        //Años de vida, TEMPORAL, esta variable se le comunica al entrar en la escena
        this.añosDeVida = 100;

        //Cantidad de años a restar por fallo, TEMPORAL
        this.añosARestar = 10;

        //Temporizador
        this.tiempoMaximo = 10;
        this.tiempoRestante = this.tiempoMaximo;

        //Cuántas preguntas debe responder el jugador
        this.preguntasParaResponder = 5;

        //Cuenta cuántas preguntas lleva el jugador y así saber cuándo acaba el minijuego
        this.contadorDePreguntas = 0;
    }

    init()
    {
        //Resetear variables
        this.fallosActuales = 0;

        this.fallosMaximos = 5;
        if(variablesSingleton.ModoInfierno) this.fallosMaximos = 3;

        //TEMPORAL
        this.añosDeVida = 100;
        this.tiempoRestante = this.tiempoMaximo;
        this.contadorDePreguntas = 0;

        this.intercambios = [];
    }


    preload()
    {
        this.load.image('contento', 'assets/minigames/Profesor/ProfeContento.png');
        this.load.image('enfadado', 'assets/minigames/Profesor/ProfeEnfadado.png');
        this.load.image('serio', 'assets/minigames/Profesor/ProfeSerio.png');
        this.load.image('corazonUI', 'assets/CorazonTemp.png');
        this.load.image('imagenContador', 'assets/minigames/Profesor/ConejoReloj.jpg');
        this.load.json('ListaDePreguntas', 'archivos/ListaDePreguntas.json');
        this.load.json('ListaPreguntasInfierno', 'archivos/ListaPreguntasInfierno.json');
    }

    create()
    {
        //Lista de preguntas
        if(variablesSingleton.ModoInfierno) this.listaPreguntas = this.cache.json.get('ListaPreguntasInfierno');
        else this.listaPreguntas = this.cache.json.get('ListaDePreguntas');

        //Controla por qué pregunta vamos
        this.indicePreguntaActual = Phaser.Math.Between(0, this.listaPreguntas.length - 1); 

        //Número de preguntas aleatorio
        this.preguntasParaResponder = Phaser.Math.Between(7, 10);

        this.spawnProfeContento();
        this.spawnProfeSerio();
        this.spawnProfeEnfadado();

        //El contento empieza siendo totalmente visible y el enfadado no se ve
        this.profeContento.setVisible(true);
        this.profeSerio.setVisible(false);
        this.profeEnfadado.setVisible(false);

        //Tiempo restante para responder
        this.textoTiempo = this.add.text(820, 0, this.tiempoMaximo, {
            fontFamily: 'Isometra',
            fontSize: '40px',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 70, y: 15 },
            align: 'right',
            wordWrap: { width: 700 }
        });
        this.textoTiempo.setDepth(10);

        this.imgContador = this.add.image(830, 17, 'imagenContador');
        this.imgContador.setDisplaySize(40, 45);
        this.imgContador.setOrigin(0, 0);
        this.imgContador.setDepth(20);

        //Sin esto su animación va rara
        this.escalaOriginalImgX = this.imgContador.scaleX;
        this.escalaOriginalImgY = this.imgContador.scaleY;

        //Boton volver
        this.boton = this.add.text(855, 515, 'VOLVER', {
            fontSize: '30px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        this.boton.setOrigin(0.5);
        this.boton.setInteractive({ useHandCursor: true });
        this.boton.setVisible(false);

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

        this.mostrarPregunta();

        variablesSingleton.crearIndicadorVida(this, '#ffffff');
    }

    spawnProfeContento()
    {
        this.profeContento = this.add.image(480, 270, 'contento');
        this.profeContento.setDisplaySize(800, 600);
    }

    spawnProfeEnfadado()
    {
        this.profeEnfadado = this.add.image(450, 300, 'enfadado');
        this.profeEnfadado.setDisplaySize(800, 600);
    }

    spawnProfeSerio()
    {
        this.profeSerio = this.add.image(480, 270, 'serio');
        this.profeSerio.setDisplaySize(800, 600);
    }

    actualizarEnfado()
    {
        this.fallosActuales++;

        if(this.fallosActuales == 2)
        {
            this.profeContento.setVisible(false);
            this.profeSerio.setVisible(true);
        }

        else if(this.fallosActuales == 4)
        {
            this.profeSerio.setVisible(false);
            this.profeEnfadado.setVisible(true);
        }

        else if(this.fallosActuales > 4)
        {
            this.mostrarComentarioProfesor(false);
            return true;
        }

        return false;
    }

    iniciarTemporizador()
    {
        //Si existe un temporizador se borra antes de crear uno nuevo
        if (this.temporizador) this.temporizador.remove();
        //Reiniciar variables
        this.tiempoRestante = this.tiempoMaximo;
        this.textoTiempo.setText(String(this.tiempoRestante));
        // Vuelve a negro al empezar
        this.textoTiempo.setColor('#000000');
        this.textoTiempo.setBackgroundColor('#ffffff');
        this.preguntaActiva = true;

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

        if(variablesSingleton.ModoInfierno && this.intercambios.includes(this.tiempoRestante)) this.miPregunta.intercambiaRespuestas();        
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
            this.textoTiempo.setBackgroundColor('#ff0000');
            this.temporizador.remove();

            //Solo contar el fallo si aún había pregunta activa
            if (this.preguntaActiva) 
            {
                this.preguntaActiva = false;
                this.miPregunta.listaRespuestas.forEach(b => b.disableInteractive());
                this.procesarFallo();
            }
        }

        //Animación del contador
        this.animacionLatido(this.textoTiempo, 1.2, 1.2, 200);

        //Animación de la imagen del contador
        this.animacionLatido(this.imgContador, this.escalaOriginalImgX * 1.2, this.escalaOriginalImgY * 1.2, 200);
    }

    procesarFallo()
    {
        variablesSingleton.modificarVida(-3);
        const partidaTerminada = this.actualizarEnfado();
        if (partidaTerminada === true) return;
        this.siguientePregunta();
    }

    mostrarPregunta()
    {
        //Si se ha respondido a todo acaba
        if (this.contadorDePreguntas >= this.preguntasParaResponder) 
        {
            this.mostrarComentarioProfesor(true);
            return;
        }

        // Si ya había una pregunta en pantalla, se destruye
        if (this.miPregunta) 
        {
            this.miPregunta.destroy();
        }

        // Cogemos los datos de la pregunta actual
        let datos = this.listaPreguntas[this.indicePreguntaActual];

        this.miPregunta = new pregunta(
            this, 
            520, 60, 
            datos.texto, 
            datos.opciones, 
            datos.correcta
        );

        this.miPregunta.setDepth(100); 

        //Asignar preguntas a intercambiar si está activo el modo infierno
        this.intercambios = [];
        if (variablesSingleton.ModoInfierno)
        {
            let numIntercambios = Phaser.Math.Between(2, 4);

            //Sacar los segundos en el que intercambiar las preguntas. Para cuando el array contenga el número de intercambios objetivo
            while (this.intercambios.length < numIntercambios)
            {
                let segundo = Phaser.Math.Between(1, this.tiempoMaximo - 1);
                if (!this.intercambios.includes(segundo))
                {
                    this.intercambios.push(segundo);
                }
            }
        }

        this.iniciarTemporizador();

        //Si se ha acertado se quita al profe enfadado y se vuelve a poner al contento
        this.miPregunta.on('acierto', () => {
            console.log("¡Has acertado!");
            variablesSingleton.modificarVida(5);
            //Si existe un temporizador se borra antes de crear uno nuevo
            if (this.temporizador) this.temporizador.remove();
            this.siguientePregunta();
        });

        //Si se ha fallado se quita al profe contento y se pone al enfadado
        this.miPregunta.on('fallo', () => {
            console.log("¡Has fallado!");
            this.temporizador.remove();
            this.procesarFallo();
        });
    }

    siguientePregunta()
    {
        //Aumentar el índice de pregunta
        this.indicePreguntaActual = Phaser.Math.Between(0, this.listaPreguntas.length - 1);
        this.contadorDePreguntas++;
        
        // Temporizador entre preguntas para poder ver cuál era la respuesta
        this.time.delayedCall(1500, () => {
            this.mostrarPregunta();
        });
    }

    obtenerComentarioFinal(esVictoria)
    {
        let texto = '';
        let colorTexto = '#4aff4a';
        let colorFondo = '#003300';

        if (esVictoria === true)
        {
            if (this.fallosActuales === 0)
            {
                texto = '¡SOBRESALIENTE! ¡NI UN SOLO FALLO!';
                colorTexto = '#aaffaa';
                colorFondo = '#005500';
            }
            else if (this.fallosActuales <= 2)
            {
                texto = '¡NOTABLE! ¡BUEN TRABAJO!';
                colorTexto = '#4aff4a';
                colorFondo = '#003300';
            }
            else
            {
                texto = 'BUENO... AL MENOS HAS APROBADO';
                colorTexto = '#ffff66';
                colorFondo = '#4a3a00';
            }
        }
        else
        {
            //Comentarios aleatorios para que no sea siempre igual
            const comentariosDerrota = [
                '¡ESTOY HARTO! ¡SUSPENDIDO!',
                '¡NO HAS ESTUDIADO NADA!',
                '¡FUERA DE MI CLASE!',
                '¡ESTA ES LA PEOR CLASE QUE HE DADO!'
            ];

            texto = Phaser.Utils.Array.GetRandom(comentariosDerrota);
            colorTexto = '#ff6666';
            colorFondo = '#4a0000';
        }

        return { texto, colorTexto, colorFondo };
    }

    mostrarComentarioProfesor(esVictoria)
    {
        //Parar el temporizador
        if (this.temporizador) this.temporizador.remove();

        const comentario = this.obtenerComentarioFinal(esVictoria);

        const cartel = this.add.text(480, 100, comentario.texto, {
            fontSize: '30px',
            fontFamily: 'Isometra',
            color: comentario.colorTexto,
            backgroundColor: comentario.colorFondo,
            padding: { x: 30, y: 15 },
            align: 'center',
            stroke: '#000000',
            strokeThickness: 4
        });
        cartel.setOrigin(0.5);
        cartel.setDepth(300);
        cartel.setScale(0);

        this.tweens.add({
            targets: cartel,
            scale: 1,
            duration: 400,
            ease: 'Back.easeOut'
        });

        //Si es derrota, el profe enfadado tiembla
        if (esVictoria === false && this.profeEnfadado)
        {
            this.tweens.add({
                targets: this.profeEnfadado,
                x: { from: 450, to: 470 },
                duration: 80,
                yoyo: true,
                repeat: 5,
                ease: 'Sine.easeInOut'
            });
        }

        //Esperamos para que se lea y cerramos
        this.time.delayedCall(2200, () => {
            cartel.destroy();

            if (variablesSingleton.MinijuegosDebug) this.boton.setVisible(true);
            else
            {
                variablesSingleton.volverAlTablero(this);
            }
        });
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

