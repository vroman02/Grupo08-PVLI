import VariablesGlobales from "./VariablesGlobales.js";
import Inventario from "./Inventario.js";

export default class TableroPrincipal extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'tablero-principal' });
    }

    preload()
    {
        const TABLERO_DEBUG = true;
        //Imagen personaje
        this.load.image('personaje-lateral', 'assets/characters/PersonajeLateral.png');

        //fuente ISOMETRA
        this.loadFont('Isometra', 'assets/fonts/Isometra-Regular.ttf');

        //caras dado
        this.load.image('dado1', 'assets/dice/1.png');
        this.load.image('dado2', 'assets/dice/2.png');
        this.load.image('dado3', 'assets/dice/3.png');
        this.load.image('dado4', 'assets/dice/4.png');
        this.load.image('dado5', 'assets/dice/5.png');
        this.load.image('dado6', 'assets/dice/6.png');

        //imagen moneda
        this.load.image('moneda-destino', 'assets/coin/goldcoin-1.png');

        //Tablero aleatorio si no estamos en modo debug
        if(TABLERO_DEBUG)
        {
            this.load.json('tableroData', `tableros/tablero-DEBUG.json`);
        }
        else
        {
            this.numTableroElegido = Phaser.Math.Between(1, 5);
            this.load.json('tableroData', `tableros/tablero-${this.numTableroElegido}.json`);
        }
    }

    loadFont(name, url)
    {
        let newFont = new FontFace(name, `url(${url})`);
        newFont.load().then(function (loaded) {
            document.fonts.add(loaded);
        }).catch(function (error) {
            return error;
        });
    }

    create()
    {
        this.cameras.main.setBackgroundColor('#99c9f0');

        //Desactiva el menú del click derecho
        this.input.mouse.disableContextMenu();

        //Segunda cámara para que no se mueva el HUD
        this.hudCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
        this.objetosHUD = [];
        this.objetosMundo = [];

        //Resetear variables al volver al tablero
        this.events.on('wake', () => 
        {
            this.tirandoDado = false;
            this.esperandoEleccion = false;
            this.arrastrando = false;
            ratonInicioX = 0;
            ratonInicioY = 0;
            camaraInicioX = this.cameras.main.scrollX;
            camaraInicioY = this.cameras.main.scrollY;
        });

    //INICIALIZAR TABLERO
        const data = this.cache.json.get('tableroData');

        //Clonar los datos cacheados a variable local (petaba si no)
        this.nodos = structuredClone(data.nodos);

        //Límites de la cámara
        const LIMITE_X_MIN = -2500;
        const LIMITE_X_MAX =  5000;
        const LIMITE_Y_MIN = -3000;
        const LIMITE_Y_MAX =  3500;

        this.cameras.main.setBounds(
            LIMITE_X_MIN,
            LIMITE_Y_MIN,
            LIMITE_X_MAX - LIMITE_X_MIN,
            LIMITE_Y_MAX - LIMITE_Y_MIN
        );

    //MOVIMIENTO DE CÁMARA
        this.arrastrando = false;
        let ratonInicioX = 0;
        let ratonInicioY = 0;
        let camaraInicioX = 0;
        let camaraInicioY = 0;

        //Activar movimiento si se pulsa el click izqdo
        this.input.on('pointerdown', (pointer) => 
        {
            if (pointer.leftButtonDown())
            {
                this.arrastrando = true;
                ratonInicioX = pointer.x;
                ratonInicioY = pointer.y;
                camaraInicioX = this.cameras.main.scrollX;
                camaraInicioY = this.cameras.main.scrollY;
            }
        });

        //Desactivar arrastrado si se suelta el click
        this.input.on('pointerup', (pointer) => 
        {
            if (pointer.leftButtonReleased()) this.arrastrando = false;
        });

        //Si se mueve el ratón mover la cámara
        this.input.on('pointermove', (pointer) => 
        {
            if (this.arrastrando || pointer.leftButtonDown())
            {
                const movimientoX = pointer.x - ratonInicioX;
                const movimientoY = pointer.y - ratonInicioY;
                const zoomActual = this.cameras.main.zoom;
        
                //Cuanto mas lejos más rápido se mueve (calidad de vida)
                this.cameras.main.scrollX = camaraInicioX - (movimientoX / zoomActual);
                this.cameras.main.scrollY = camaraInicioY - (movimientoY / zoomActual);
            }   
        });

        //Zoom con la rueda del ratón
        this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => 
        {
            const camara = this.cameras.main;
            let paso;
            if (deltaY > 0) paso = -0.2;    //La rueda va hacia abajo, se aleja la cámara
            else paso = 0.2;    //La reuda va hacia arriba, se acerca la cámara

            //Límite de zoom in y out
            const zoomObjetivo = Phaser.Math.Clamp(camara.zoom + paso, 0.2, 2.0);

            //Evitar más de un tween a la vez
            if (this.tweenZoom) this.tweenZoom.stop();

            this.tweenZoom = this.tweens.add({
                targets: camara,
                zoom: zoomObjetivo,
                duration: 100,
                ease: 'Sine.easeOut'
            });
        });

    //DIBUJAR CASILLAS
        const tamano = 45;
        const colores = [0xffffff, 0x00ff00, 0xff0000, 0xffff00];   //cada tipo es un color 0 blanco, 1 verde, 2 rojo , 3 casilla final (lógicamente solo puede haber una y al final)

        //Líneas que conectan las casillas. Son de color gris
        const lineas = this.add.graphics();
        lineas.lineStyle(2, 0x555555, 0.7);
        lineas.setDepth(-1);    //Se ve por debajo de todo
        this.objetosMundo.push(lineas);

        //Conectarlos con líneas
        this.nodos.forEach(casilla => 
        {
            casilla.siguientes.forEach(i => 
            {
                const sig = this.nodos[i];
                //Conecta dos casillas con una línea
                lineas.lineBetween(casilla.x, casilla.y, sig.x, sig.y);
            });
        });

        //Dibujar las casillas
        this.nodos.forEach(casilla => 
        {
            casilla.rectangle = this.add.rectangle(casilla.x, casilla.y, tamano, tamano, colores[casilla.tipo]);
            this.objetosMundo.push(casilla.rectangle);
        });

    //DADO //////////////
        this.dado = this.add.image(480, 120, 'dado1');
        this.dado.setDisplaySize(90, 90);
        this.objetosHUD.push(this.dado);


        this.tirandoDado = false;
        this.esperandoEleccion = false;
        this.marcadoresEleccion = [];

    //PERSONAJE
        this.MAX_VIDA_PJ = 100;
        this.posicionJugador = 0;
        const casillaInicio = this.nodos[0];   //Casilla de inicio

        this.personaje = this.add.image(casillaInicio.x, casillaInicio.y, 'personaje-lateral');
        this.personaje.setDisplaySize(80, 80);
        this.personaje.setDepth(1); //Para que se dibuje por delante del tablero
        this.objetosMundo.push(this.personaje);

        //Centrar la cámara ahí
        this.cameras.main.centerOn(casillaInicio.x, casillaInicio.y);

        //los años restantes de vida del jugador
        this.esperanzaVida = this.MAX_VIDA_PJ;

        //creo el inventario del jugador
        this.inventario = new Inventario();

    //HUD
        //texto esperanza de vida
        const textoVida = this.add.text(30, 30, 'ESPERANZA DE VIDA: ', {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: '#000000'
        });
        this.objetosHUD.push(textoVida);

        //variable a mostar de la vida
        this.valorEsperanzaVida = this.add.text(235, 50, this.esperanzaVida, {
            fontSize: '25px',
            fontFamily: 'Isometra',
            color: '#fc3636'
        });
        this.objetosHUD.push(this.valorEsperanzaVida);

        //BARRA DE VIDA (VISUAL)
        this.ANCHO_BARRA = 200;
        this.ALTO_BARRA = 15;

        //barra de fondo negra
        this.barraFondo = this.add.rectangle(
            30, 60,
            this.ANCHO_BARRA,
            this.ALTO_BARRA,
            0x000000
        );
        this.barraFondo.setOrigin(0, 0);
        this.objetosHUD.push(this.barraFondo);

        //barra de vida roja
        this.barraVida = this.add.rectangle(
            30, 60,
            this.ANCHO_BARRA,
            this.ALTO_BARRA,
            0xff0000
        );
        this.barraVida.setOrigin(0, 0);
        this.objetosHUD.push(this.barraVida);

        //resalto la casilla en la q esta el jugador para que sea más visual (lo pongo aqui otra vez porque si no la casilla incial no la detecta)
        this.resaltarCasilla();

    //BOTONES
        //botón tirar dados
        const botonDados = this.add.text(930, 30, 'TIRAR DADO', {
            fontSize: '25px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        botonDados.setOrigin(1, 0);
        botonDados.setInteractive({ useHandCursor: true });

        botonDados.on('pointerdown', () => {
            //llamo a tirar dado
            this.tirarDado();
        });

        botonDados.on('pointerover', () => {
            botonDados.setStyle({
                color: '#000000',
                backgroundColor: '#83e5ee'
            });
        });

        botonDados.on('pointerout', () => {
            botonDados.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });
        this.objetosHUD.push(botonDados);

        //Boton volver
        const boton = this.add.text(900, 500, 'VOLVER', {
            fontSize: '10px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        boton.setOrigin(0.5);
        boton.setInteractive({ useHandCursor: true });

        boton.on('pointerover', () => {
            boton.setStyle({
                color: '#ffffff',
                backgroundColor: '#2274d7'
            });
        });

        boton.on('pointerout', () => {
            boton.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        //Si está tirando un dado impedir que se vuelva al menú
        boton.on('pointerdown', () => {
            if (this.tirandoDado) return;
            this.scene.launch('menu-principal', { tablero: this });
            this.scene.sleep();
        });
        this.objetosHUD.push(boton);

        //boton apuestas
        const botonApuestas = this.add.text(150, 500, 'Apuestas', {
            fontSize: '10px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        botonApuestas.setOrigin(0.5);
        botonApuestas.setInteractive({ useHandCursor: true });

        botonApuestas.on('pointerover', () => {
            botonApuestas.setStyle({
                color: '#ffffff',
                backgroundColor: '#ff0000'
            });
        });

        botonApuestas.on('pointerout', () => {
            botonApuestas.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        //Si está tirando un dado impedir que se cargue la escena
        botonApuestas.on('pointerdown', () => {
            if (this.tirandoDado) return;
            this.cerrarInventario();
            this.scene.launch('apuestas', { tablero: this });
            this.scene.pause();
        });
        this.objetosHUD.push(botonApuestas);

        //boton tienda
        const botonTienda = this.add.text(60, 500, 'TIENDA', 
        {
            fontSize: '10px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        botonTienda.setOrigin(0.5);
        botonTienda.setInteractive({ useHandCursor: true });

        botonTienda.on('pointerover', () => 
        {
            botonTienda.setStyle({
                color: '#000000',
                backgroundColor: '#2274d7'
            });
        });

        botonTienda.on('pointerout', () => 
        {
            botonTienda.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        botonTienda.on('pointerdown', () => 
        {
            if (this.tirandoDado) return;
            this.cerrarInventario();
            this.scene.launch('tienda', { tablero: this });
            this.scene.pause();
        });
        this.objetosHUD.push(botonTienda);

        //botón del inventario (mochila)
        const botonInventario = this.add.text(250, 500, 'MOCHILA', 
        {
            fontSize: '10px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        botonInventario.setOrigin(0.5);
        botonInventario.setInteractive({ useHandCursor: true });

        botonInventario.on('pointerover', () => 
        {
            botonInventario.setStyle({
                color: '#000000',
                backgroundColor: '#ffcc00'
            });
        });

        botonInventario.on('pointerout', () => 
        {
            botonInventario.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        botonInventario.on('pointerdown', () => 
        {
            if (this.tirandoDado) return;
            this.mostrarInventario();
        });
        this.objetosHUD.push(botonInventario);

    //ASIGNAR QUÉ DIBUJA CADA CÁMARA
        this.cameras.main.ignore(this.objetosHUD);
        this.hudCam.ignore(this.objetosMundo);

    }

    comprobarCasillaJugador(tipo)
    {
        if (tipo == 1)
        {
            return this.casillaMinijuego();
        }
        else if (tipo == 2)
        {
            return this.casillaPerderVida();
        }
        else if (tipo == 3)
        {
            return this.casillaGanar();
        }

        return false;
    }

    casillaMinijuego()
    {
        let numAleatorio = Phaser.Math.Between(0, 5);
        let escenaMinijuego = '';
        let nombreMinijuego = '';
        switch (numAleatorio)
        {
            //minijuego pesca
            case 0:
                escenaMinijuego = 'pesca-minigame';
                nombreMinijuego = '¡PESCA!';
                break;
            //minijuego bomba
            case 1:
                escenaMinijuego = 'bomba-minigame';
                nombreMinijuego = '¡BOMBA!';
                break;
            //mini pintura
            case 2:
                escenaMinijuego = 'limpieza-minigame';
                nombreMinijuego = '¡LIMPIEZA!';
                break;
            //minijuego kendama
            case 3:
                escenaMinijuego = 'kendama-minigame';
                nombreMinijuego = '¡KENDAMA!';
                break;
            //minijuego disparos
            case 4:
                escenaMinijuego = 'shooter-minigame';
                nombreMinijuego = '¡DISPAROS!';
                break;
            //minijuego profesor
            case 5:
                escenaMinijuego = 'profesor-minigame';
                nombreMinijuego = '¡EL PROFESOR!';
                break;

            default:
                console.log("TIPO DE CASILLA DESCONOCIDO");
                break;
        }

        // Pequeña alerta visual
        const textoMinijuego = this.add.text(480, 200, nombreMinijuego, 
        {
            fontSize: '40px',
            fontFamily: 'Isometra',
            color: '#ffffff',
            backgroundColor: '#000000cc',
            padding: { x: 20, y: 10 }
        });

        textoMinijuego.setOrigin(0.5);
        textoMinijuego.setDepth(100);
        this.objetosHUD.push(textoMinijuego);
        this.cameras.main.ignore(textoMinijuego);

        //Lanzar el minijuego sin destruir el tablero tras una espera para poder leer el texto
        this.time.delayedCall(1000, () => 
        {
            textoMinijuego.destroy();
            this.scene.launch(escenaMinijuego, { tablero: this });
            this.scene.sleep(); //Pausa el tablero
        });

        return true;
    }

    casillaPerderVida()
    {
        const PERDIDA_VIDA_ROJA = 30;

        this.esperanzaVida = Math.max(0, this.esperanzaVida - PERDIDA_VIDA_ROJA);
        this.valorEsperanzaVida.setText(this.esperanzaVida);
        this.barraVida.setSize(this.ANCHO_BARRA * (this.esperanzaVida / this.MAX_VIDA_PJ), this.ALTO_BARRA);
        console.log("pierdes vida");

        //Texto que indica cuánta vida pierdes
        const textoPerderVida = this.add.text(480, 200, '-' + PERDIDA_VIDA_ROJA + ' AÑOS', {
            fontSize: '40px', 
            fontFamily: 'Isometra', 
            color: '#ff0000',
            backgroundColor: '#000000cc', 
            padding: { x: 20, y: 10 }
        });
        textoPerderVida.setOrigin(0.5);
        textoPerderVida.setDepth(100);
        
        //Añadirlo a elementos del HUD
        this.objetosHUD.push(textoPerderVida);
        this.cameras.main.ignore(textoPerderVida);

        this.tweens.add({
            targets: textoPerderVida,
            y: 150,
            alpha: 0,
            duration: 1000,
            ease: 'Cubic.easeOut',
            onComplete: () => textoPerderVida.destroy()
        });

        //Desbloqueamos el dado después de 1 segundo
        this.time.delayedCall(1000, () => 
        {
            this.tirandoDado = false;
            this.esperandoEleccion = false;
        });

        return true;
    }

    casillaGanar()
    {
        const textoGanar = this.add.text(480, 270, '¡HAS GANADO!', 
        {
        fontSize: '50px',
        fontFamily: 'Isometra', 
        color: '#ffff00',
        backgroundColor: '#000000cc', 
        padding: { x: 20, y: 10 }
        });
        textoGanar.setOrigin(0.5);
        textoGanar.setDepth(100);
        textoGanar.setScale(0);

        //Añadir el texto a los objetos deo HUD
        this.objetosHUD.push(textoGanar);
        this.cameras.main.ignore(textoGanar);

        this.tweens.add({
            targets: textoGanar,
            scale: 1,
            duration: 500,
            ease: 'Back.easeOut'
        });

        //Esperar 2 segundos antes de cambiar de escena
        this.time.delayedCall(2000, () => {
            this.scene.launch('escena-manolo', { tablero: this });
            this.scene.pause();
        });

        return true;
    }

    tirarDado()
    {
        //si ya estamos tirando el dado no hace nada
        if (this.tirandoDado || this.esperandoEleccion) return;

        this.tirandoDado = true;

        //genero un número aleatorio del 1 al 6
        const resultado = Phaser.Math.Between(1, 6);

        //numero máximo de cambios de cara
        const NUM_CAMBIOS_CARA = 20;
        let cambios = 0;

        //creo un obnjeto con la propiedad d progreso que irá incrementando de 0 a 12 en 2s (2000ms)
        const animacion = { progreso: 0 };

        this.tweens.add({
            targets: animacion,
            progreso: NUM_CAMBIOS_CARA,
            duration: 2000,
            ease: 'Linear',

            //mientras se esta ejecuntando el tween cambio las caras del dado
            onUpdate: () => {
                const nuevoCambio = Math.floor(animacion.progreso);

                if (nuevoCambio > cambios)// && cambios < NUM_CAMBIOS_CARA)
                {
                    cambios = nuevoCambio;
                    this.dado.setTexture('dado' + Phaser.Math.Between(1, 6));
                }
            },

            //cuando termina el tween ejecuto la logica
            onComplete: () => 
            {
                this.dado.setTexture('dado' + resultado);
                this.dado.rotation = 0;
                console.log('Dado:', resultado);
                this.moverJugador(resultado);
            }
        });

        //hago que gire el dado
        this.tweens.add({
            targets: this.dado,
            rotation: Math.PI * 4,
            duration: 2000,
            ease: 'Cubic.easeOut'
        });
    }

    moverJugador(pasosRestantes)
    {
        const casillaActual = this.nodos[this.posicionJugador];

        //Si el jugador está parado se comprueba su casilla y se desactiva el estado de tirando dado
        if (pasosRestantes <= 0 || casillaActual.tipo === 3 || casillaActual.siguientes.length === 0)
        {
            const bloqueado = this.comprobarCasillaJugador(casillaActual.tipo);
            if (!bloqueado) 
            {
                this.tirandoDado = false;
                this.esperandoEleccion = false;
            }
            return;
        }

        const opciones = casillaActual.siguientes;
        //Si solo hay 1 opcion no es intersección
        if (opciones.length === 1)
        {
            this.posicionJugador = opciones[0];
            this.actualizarPosicionJugador();
            //Delay de movimiento para que parezca como un party game
            this.time.delayedCall(300, () => { this.moverJugador(pasosRestantes - 1); });
        }
        else
        {
            this.mostrarEleccion(opciones, pasosRestantes);
        }
    }

    actualizarPosicionJugador()
    {
        const casilla = this.nodos[this.posicionJugador];
        this.personaje.setPosition(casilla.x, casilla.y);
        this.resaltarCasilla();

        //Mover la cámara hacia el jugador
        if (!this.arrastrando) this.cameras.main.pan(casilla.x, casilla.y, 500, 'Sine.easeInOut');
    }

    mostrarEleccion(opciones, pasosRestantes)
    {
        this.esperandoEleccion = true;

        //Mostrar texto de pregunta
        this.textoEleccion = this.add.text(480, 40, '¿A DÓNDE QUIERES IR?',
        {
            fontSize: '22px', fontFamily: 'Isometra',
            color: '#ffffff', backgroundColor: '#000000cc',
            padding: { x: 15, y: 6 }
        })
        this.textoEleccion.setOrigin(0.5);
        this.textoEleccion.setDepth(30);
        
        //Meter en los objetos de UI el texto de pregunta y hacer que la cámara principal lo ignore
        this.objetosHUD.push(this.textoEleccion);
        this.cameras.main.ignore(this.textoEleccion); // Es HUD

        opciones.forEach(i => 
        {
            const casilla = this.nodos[i];

            const marcador = this.add.circle(casilla.x, casilla.y, 20, 0x00aaff, 0.35);
            marcador.setStrokeStyle(3, 0x00aaff);   //Borde
            marcador.setDepth(5);
            marcador.setInteractive({ useHandCursor: true });
            
            //Meter en los objetos de mundo el marcador y hacer que la cámara de HUD lo ignore
            this.objetosMundo.push(marcador);
            this.hudCam.ignore(marcador);

            const tweenMarcador = this.tweens.add({
                targets: marcador,
                scale: { from: 1, to: 1.25 },
                duration: 500,
                yoyo: true,
                repeat: -1
            });

            //Cuando pulsas en un marcador eliges esa dirección
            marcador.on('pointerdown', () => 
            {
                this.elegirDireccion(i, pasosRestantes);
            });

            //Guardar para saber qué borrar en elegirDireccion
            this.marcadoresEleccion.push({ marcador, tween: tweenMarcador });
        });
    }

    elegirDireccion(i, pasosRestantes)
    {
        //Borrar los marcadores
        this.marcadoresEleccion.forEach(m => 
        {
            m.tween.stop();
            m.marcador.destroy();
        });
        this.marcadoresEleccion = [];

        //Borrar el texto de pregunta
        if (this.textoEleccion) 
        {
            this.textoEleccion.destroy();
            this.textoEleccion = null;
        }

        //Salir del estado de espera
        this.esperandoEleccion = false;
        this.posicionJugador = i;
        this.actualizarPosicionJugador();

        //Delay de movimiento para que parezca como un party game
        this.time.delayedCall(300, () => {
            this.moverJugador(pasosRestantes - 1);
        });
    }

    resaltarCasilla()
    {
        //detener el tween anterior si existe
        if (this.tweenCasilla) this.tweenCasilla.stop();

        //recupero el aspecto original de todas las casillas (cambiando su alpha que es lo único que modifica el tween)
        this.nodos.forEach(casilla => 
        {
            casilla.rectangle.setAlpha(1);
        });

        //miro cual es  la casilla actual
        const casillaActual = this.nodos[this.posicionJugador].rectangle;

        //pongo el efecto de parpadeo
        this.tweenCasilla = this.tweens.add({
            targets: casillaActual,
            alpha: 0.5,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    mostrarInventario()
    {
        //cierro la mochila si ya está abierta
        if (this.panelInventario)
        {
            this.panelInventario.destroy();
            this.panelInventario = null;
            return;
        }

        //creo el panel d la mochila
        this.panelInventario = this.add.container(480, 270);
        this.panelInventario.setDepth(10);
        this.objetosHUD.push(this.panelInventario);
        this.cameras.main.ignore(this.panelInventario);

        const fondo = this.add.rectangle(0, 0, 500, 350, 0x241b18);
        fondo.setStrokeStyle(3, 0xffffff);

        const titulo = this.add.text(0, -145, 'INVENTARIO', {
            fontSize: '28px',
            fontFamily: 'Isometra',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.panelInventario.add([fondo, titulo]);

        //muestro los objetos que tengo
        const objetos = this.inventario.obtenerObjetos();

        if (objetos.length === 0)
        {
            const vacio = this.add.text(0, 0, 'Inventario vacío', {
                fontSize: '22px',
                fontFamily: 'Isometra',
                color: '#ffffff'
            }).setOrigin(0.5);

            this.panelInventario.add(vacio);
        }
        else
        {
            objetos.forEach((objeto, indice) => {

                //calculo la posición del objeto
                const x = -150 + indice * 150;
                const y = -20;

                //muestro la imagen del objeto
                const imagen = this.add.image(x, y, objeto.textura);
                imagen.setScale(55 / Math.max(imagen.width, imagen.height));

                //permito utilizar el objeto al pulsarlo
                imagen.setInteractive({ useHandCursor: true });

                imagen.on('pointerdown', () => {
                    this.usarObjeto(objeto, indice);
                });

                //pongo el nombre debajo de la imagen
                const texto = this.add.text(x, y + 38, objeto.nombre, {
                    fontSize: '12px',
                    fontFamily: 'Isometra',
                    color: '#ffffff'
                }).setOrigin(0.5);

                this.panelInventario.add([imagen, texto]);
            });
        }
    }

    //cierro la mochila si está abierta
    //esto es porque si no al cambiar d escena se quedaba abierto y sina actualizarse
    cerrarInventario()
    {
        if (this.panelInventario)
        {
            this.panelInventario.destroy();
            this.panelInventario = null;
        }
    }

    //utilizo un objeto del inventario
    usarObjeto(objeto, indice)
    {
        //compruebo qué efecto tiene el objeto
        if (objeto.efecto == 'moneda')
        {
            this.lanzarMoneda(objeto, indice);
        }

        //aquiiii hay q ir metiendo el resto segun se vayan creando
        //@todos
    }

    //lanzo la moneda y aplico su efecto
    lanzarMoneda(objeto, indice)
    {
        //evito lanzar varias monedas a la vez
        if (this.monedaGirando)
        {
            return;
        }

        this.monedaGirando = true;

        //elijo aleatoriamente si sale cara o cruz
        const resultadoMoneda = Phaser.Math.Between(1, 2);

        //cierro la mochila
        this.cerrarInventario();

        //oscurezco el tablero mientras gira la moneda
        const fondo = this.add.rectangle(
            480, 270, 960, 540, 0x000000, 0.65
        ).setDepth(20).setInteractive();

        //creo la moneda en el centro de la pantalla
        const moneda = this.add.sprite(480, 240, 'goldcoin-1');
        moneda.setScale(3);
        moneda.setDepth(21);

        //La cámara del mundo ignoran el fondo y la moneda
        this.cameras.main.ignore(fondo);
        this.cameras.main.ignore(moneda);

        //reproduzco la animación
        moneda.play('girar-moneda');

        //cuando termina el giro muestro el resultado
        moneda.once('animationcomplete', () => {

            let cantidad = objeto.cantidad;
            let resultado;
            let color;

            if (resultadoMoneda == 1)
            {
                //cara, gano años
                moneda.setTexture('goldcoin-heads');
                resultado = 'CARA: +' + cantidad + ' AÑOS';
                color = '#108510';
            }
            else
            {
                //cruz, pierdo años
                moneda.setTexture('goldcoin-tails');
                cantidad = -cantidad;
                resultado = 'CRUZ: ' + cantidad + ' AÑOS';
                color = '#ff4444';
            }

            //la vida siempre queda entre 0 y 100
            this.esperanzaVida = Phaser.Math.Clamp(this.esperanzaVida + cantidad, 0, this.MAX_VIDA_PJ);
            this.valorEsperanzaVida.setText(String(this.esperanzaVida));

            const ancho = this.ANCHO_BARRA * this.esperanzaVida / this.MAX_VIDA_PJ;
            this.barraVida.setSize(ancho, this.ALTO_BARRA);

            //elimino la moneda utilizada del inventario
            this.inventario.eliminarObjeto(indice);

            //muestro el resultado debajo de la moneda
            const texto = this.add.text(480, 370, resultado, {
                fontFamily: 'Isometra',
                fontSize: '28px',
                color: color
            });
            texto.setOrigin(0.5);
            texto.setDepth(21);

            //Ocultar el texto a la cámara del mundo
            this.cameras.main.ignore(texto);

            //espero 1,5 segundos antes de quitar la animación
            this.time.delayedCall(1500, () => {
                moneda.destroy();
                texto.destroy();
                fondo.destroy();

                this.monedaGirando = false;
            });
        });
    }
}
