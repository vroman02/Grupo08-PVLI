import {variablesSingleton} from "./VariablesGlobales.js";
import Inventario from "./Inventario.js";
import Leyenda from "./Leyenda.js";
import Jugador from "./Jugador.js";

export default class TableroPrincipal extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'tablero-principal' });
    }

    preload()
    {
        const TABLERO_DEBUG = true; //<--- PUESTO A FALSE (POR MARCOS SOLANO)
        const TABLERO_PREDEFINIDO = false;

        //imagen personaje
        this.load.spritesheet('jugador', 'assets/characters/Jugador.png', {
            frameWidth: 256,
            frameHeight: 384
        });

        //fuente isometra
        this.loadFont('Isometra', 'assets/fonts/Isometra-Regular.ttf');

        //fondo del tablero
        this.load.image('fondo-tablero', 'assets/backgrounds/FondoTablero.png');
        this.load.image('fondo-tablero-infierno', 'assets/backgrounds/FondoTableroInfierno.png');


        //caras dado
        this.load.image('dado1', 'assets/dice/1.png');
        this.load.image('dado2', 'assets/dice/2.png');
        this.load.image('dado3', 'assets/dice/3.png');
        this.load.image('dado4', 'assets/dice/4.png');
        this.load.image('dado5', 'assets/dice/5.png');
        this.load.image('dado6', 'assets/dice/6.png');

        //imagen moneda
        this.load.image('moneda-destino', 'assets/coin/goldcoin-1.png');

        if (TABLERO_DEBUG)
        {
            this.load.json('tableroData', 'tableros/tablero-DEBUG.json');
        }
        else if(TABLERO_PREDEFINIDO)
        {
            this.load.json('tableroData', 'tableros/tablero-DEMO.json');
        }
        else
        {
            this.numTableroElegido = Phaser.Math.Between(1, 5);
            console.log(this.numTableroElegido);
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
        console.log('MODO INFIERNO:', variablesSingleton.ModoInfierno);

        this.cameras.main.setBackgroundColor('#ffffff');
        this.input.mouse.disableContextMenu();

        //segunda cámara para que no se mueva el hud
        this.hudCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
        this.objetosHUD = [];
        this.objetosMundo = [];

        //creo la leyenda para los objetos de la mochila
        this.leyenda = new Leyenda(this);
        this.cameras.main.ignore(this.leyenda.texto);

        this.jugadores = [
            new Jugador(1, 0xff0000), //Jugador 1 (Rojo)
            new Jugador(2, 0x0000ff)  //Jugador 2 (Azul)
        ];
        this.turnoActual = 0;

        this.jugadorActual = this.jugadores[this.turnoActual];
        variablesSingleton.jugadorActual = this.jugadorActual;
        variablesSingleton.tableroActual = this;


        //movimiento de cámara
        this.arrastrando = false;
        let ratonInicioX = 0;
        let ratonInicioY = 0;
        let camaraInicioX = 0;
        let camaraInicioY = 0;

        this.events.on('wake', () =>
        {
            this.tirandoDado = false;
            this.esperandoEleccion = false;
            this.arrastrando = false;
            ratonInicioX = 0;
            ratonInicioY = 0;

            const zoomMin = this.calcularZoomMinimo();
            if (this.cameras.main.zoom < zoomMin) this.cameras.main.setZoom(zoomMin);

            const sprite = this.jugadorActual.sprite;
            this.cameras.main.centerOn(sprite.x, sprite.y);
            camaraInicioX = this.cameras.main.scrollX;
            camaraInicioY = this.cameras.main.scrollY;

            //Si venimos de un minijuego, cambiamos de turno
            if (this.esperandoMinijuego) 
            {
                this.esperandoMinijuego = false;
                this.time.delayedCall(500, () => this.cambiarTurno());
            }
        });

        //inicializar tablero
        const data = this.cache.json.get('tableroData');
        this.nodos = structuredClone(data.nodos);

        //calculo los limites reales del tablero
        const posicionesX = this.nodos.map(nodo => nodo.x);
        const posicionesY = this.nodos.map(nodo => nodo.y);

        const minX = Math.min(...posicionesX);
        const maxX = Math.max(...posicionesX);
        const minY = Math.min(...posicionesY);
        const maxY = Math.max(...posicionesY);

        //centro del tablero generado
        const centroX = (minX + maxX) / 2;
        const centroY = (minY + maxY) / 2;

        //creo el fondo centrado en el tablero
        let fondoTablero;

        if (variablesSingleton.ModoInfierno)
        {
            fondoTablero = this.add.image(centroX, centroY, 'fondo-tablero-infierno');
        }
        else
        {
            fondoTablero = this.add.image(centroX, centroY, 'fondo-tablero');
        }

        this.fondoTablero = fondoTablero;

        this.fondoTablero = fondoTablero;

        fondoTablero.setDisplaySize(
            maxX - minX + 800,
            maxY - minY + 800
        );

        fondoTablero.setDepth(-10);
        this.objetosMundo.push(fondoTablero);

        this.anchoFondo = maxX - minX + 800;
        this.altoFondo  = maxY - minY + 800;

        const bordeIzq = centroX - this.anchoFondo / 2;
        const bordeSup = centroY - this.altoFondo  / 2;

        this.cameras.main.setBounds(bordeIzq, bordeSup, this.anchoFondo, this.altoFondo);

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

        this.input.on('pointerup', (pointer) =>
        {
            if (pointer.leftButtonReleased()) this.arrastrando = false;
        });

        //Para cuando el ratón sale de la pantalla de phaser, no seguir arrastrando si al volver a ella no está apretado el click
        this.input.on('pointerupoutside', () =>
        {
            this.arrastrando = false;
        });

        this.input.on('pointermove', (pointer) =>
        {
            if (this.arrastrando || pointer.leftButtonDown())
            {
                const movimientoX = pointer.x - ratonInicioX;
                const movimientoY = pointer.y - ratonInicioY;
                const zoomActual = this.cameras.main.zoom;

                this.cameras.main.scrollX = camaraInicioX - (movimientoX / zoomActual);
                this.cameras.main.scrollY = camaraInicioY - (movimientoY / zoomActual);
            }
        });

        //zoom con la rueda
        this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) =>
        {
            const camara = this.cameras.main;
            let paso;

            if (deltaY > 0) paso = -0.2;
            else paso = 0.2;

            const zoomMin = this.calcularZoomMinimo();
            const zoomObjetivo = Phaser.Math.Clamp(camara.zoom + paso, zoomMin, 2.0);

            if (this.tweenZoom) this.tweenZoom.stop();

            this.tweenZoom = this.tweens.add({
                targets: camara,
                zoom: zoomObjetivo,
                duration: 100,
                ease: 'Sine.easeOut'
            });
        });

        //dibujar casillas
        const tamano = 45;
        //Tipo: 0 blanco, 1 verde, 2 rojo, 3 final, 4 negro, 5 azul, 6 morado
        const colores = [0xffffff, 0x00ff00, 0xff0000, 0xffff00, 0x000000, 0x0000ff, 0x800080];

        this.nodos.forEach(casilla =>
        {
            casilla.siguientes.forEach(i =>
            {
                const sig = this.nodos[i];
                
                //Calcular el punto medio para colocar la imagen
                const midX = (casilla.x + sig.x) / 2;
                const midY = (casilla.y + sig.y) / 2;
                
                //Calcular la distancia y el ángulo entre las dos casillas
                const distancia = Phaser.Math.Distance.Between(casilla.x, casilla.y, sig.x, sig.y);
                const angulo = Phaser.Math.Angle.Between(casilla.x, casilla.y, sig.x, sig.y);

                const union = this.add.image(midX, midY, 'unionCasillas');
                
                union.setDisplaySize(distancia, tamano);
                union.setRotation(angulo);
                union.setDepth(-1);
                
                this.objetosMundo.push(union);
            });
        });

        const texturasCasillas = {
            0: 'casilla-vacia',
            1: 'casilla-minijuego',
            2: 'casilla-calavera',
            3: 'casilla-victoria',
            4: 'casilla-retroceso',
            5: 'casilla-pareja',
            6: 'casilla-intercambio'
        };

        this.nodos.forEach(casilla =>
        {
            let textura = texturasCasillas[casilla.tipo];

            if (casilla.siguientes && casilla.siguientes.length > 1)
            {
                textura = 'casilla-eleccion';
            }

            let objetoCasilla;

            if (textura)
            {
                //Si tiene textura, usamos la imagen
                objetoCasilla = this.add.image(casilla.x, casilla.y, textura);
                objetoCasilla.setDisplaySize(tamano, tamano);

                if (casilla.tipo === 0 && casilla.siguientes && casilla.siguientes.length === 1)
                {
                    const sig = this.nodos[casilla.siguientes[0]];
                    const angulo = Phaser.Math.Angle.Between(
                        casilla.x, casilla.y,
                        sig.x, sig.y
                    );
                    objetoCasilla.setRotation(angulo);
                }
            }
            else
            {
                //Si no tiene textura o no es un cruce, se queda como el rectángulo original
                objetoCasilla = this.add.rectangle(
                    casilla.x, casilla.y, tamano, tamano, colores[casilla.tipo]
                );
            }
            
            casilla.rectangle = objetoCasilla;
            this.objetosMundo.push(casilla.rectangle);
        });

        //dado utilizado durante la animación
        this.dado = this.add.image(480, 120, 'dado1');
        this.dado.setDisplaySize(90, 90);
        this.dado.setVisible(false);
        this.objetosHUD.push(this.dado);

        this.tirandoDado = false;
        this.esperandoEleccion = false;
        this.marcadoresEleccion = [];

        //personaje
        const casillaInicio = this.nodos[0];

        this.tintesJugador = [0xff8888, 0x8888ff];

         //animaciones del jugador
        this.anims.create({
            key: 'caminar-izquierda',
            frames: this.anims.generateFrameNumbers('jugador', {
                start: 0,
                end: 4
            }),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'caminar-frente',
            frames: this.anims.generateFrameNumbers('jugador', {
                start: 5,
                end: 9
            }),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'caminar-derecha',
            frames: this.anims.generateFrameNumbers('jugador', {
                start: 10,
                end: 14
            }),
            frameRate: 5,
            repeat: -1
        });

        this.jugadores.forEach((jugador, index) => 
        {
            jugador.sprite = this.add.sprite(casillaInicio.x, casillaInicio.y, 'jugador');
            jugador.sprite.play('caminar-frente');
            jugador.sprite.setDisplaySize(35, 52);
            jugador.sprite.setDepth(1);
            jugador.sprite.setTint(this.tintesJugador[index]);
            this.objetosMundo.push(jugador.sprite);
        });

        const zoomMin = this.calcularZoomMinimo();
        if (this.cameras.main.zoom < zoomMin) this.cameras.main.setZoom(zoomMin);

        this.cameras.main.centerOn(casillaInicio.x, casillaInicio.y);

        this.esperanzaVida = this.MAX_VIDA_PJ;
        this.inventario = new Inventario();

        //hud
        variablesSingleton.crearIndicadorVida(this, '#000000');
        this.objetosHUD.push(this.textoVidaHUD, this.textoVida, this.barraFondo, this.barraVida);

        this.resaltarCasilla();

        //panel semitransparente para elegir el dado
        this.panelDados = this.add.container(this.scale.width - 155, 90);
        this.panelDados.setDepth(10);

        const fondoDados = this.add.rectangle(0, 0, 280, 150, 0x241b18, 0.7);
        fondoDados.setStrokeStyle(2, 0xffffff, 0.5);

        const tituloDados = this.add.text(0, -61, 'DADOS', {
            fontFamily: 'Isometra',
            fontSize: '17px',
            color: '#ffffff'
        }).setOrigin(0.5);

        //dado normal
        const dadoNormal = this.add.image(-65, 0, 'dado1');
        dadoNormal.setDisplaySize(65, 65);
        dadoNormal.setInteractive({ useHandCursor: true });

        const textoNormal = this.add.text(-65, 51, 'NORMAL', {
            fontFamily: 'Isometra',
            fontSize: '13px',
            color: '#ffffff'
        }).setOrigin(0.5);

        //arriesga dado
        this.arriesgaDado = this.add.image(65, 0, 'dado4');
        this.arriesgaDado.setDisplaySize(65, 65);
        this.arriesgaDado.setTint(0xff3333);
        this.arriesgaDado.setInteractive({ useHandCursor: true });

        this.textoArriesga = this.add.text(65, 51, 'ARRIESGA', {
            fontFamily: 'Isometra',
            fontSize: '13px',
            color: '#ff7777'
        }).setOrigin(0.5);

        //tiro el dado pulsando directamente sobre su imagen
        dadoNormal.on('pointerdown', () => this.tirarDado(false));
        this.arriesgaDado.on('pointerdown', () => this.tirarDado(true));

        //al pasar el ratón cambia de color y se balancea sin aumentar de tamaño
        const animarHover = (imagen, colorNormal, colorHover) =>
        {
            let balanceo = null;

            imagen.on('pointerover', () =>
            {
                imagen.setTint(colorHover);

                if (balanceo)
                {
                    balanceo.stop();
                }

                balanceo = this.tweens.add({
                    targets: imagen,
                    angle: { from: -10, to: 10 },
                    duration: 350,
                    ease: 'Sine.easeInOut',
                    yoyo: true,
                    repeat: -1
                });
            });

            imagen.on('pointerout', () =>
            {
                if (balanceo)
                {
                    balanceo.stop();
                    balanceo = null;
                }

                imagen.setAngle(0);
                imagen.setTint(colorNormal);
            });
        };

        animarHover(dadoNormal, 0xffffff, 0xffcc00);
        animarHover(this.arriesgaDado, 0xff3333, 0xff8888);

        this.panelDados.add([
            fondoDados,
            tituloDados,
            dadoNormal,
            textoNormal,
            this.arriesgaDado,
            this.textoArriesga
        ]);

        //oculto el dado de riesgo si ya estamos en modo infierno
        if (variablesSingleton.ModoInfierno)
        {
            this.ocultarArriesgaDado();
        }

        this.objetosHUD.push(this.panelDados);

        //botón volver
        const boton = this.add.text(900, 500, 'VOLVER', {
            fontSize: '10px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        boton.setOrigin(0.5);
        boton.setInteractive({ useHandCursor: true });

        boton.on('pointerover', () =>
        {
            boton.setStyle({
                color: '#ffffff',
                backgroundColor: '#2274d7'
            });
        });

        boton.on('pointerout', () =>
        {
            boton.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

        boton.on('pointerdown', () =>
        {
            if (this.tirandoDado) return;
            variablesSingleton.ModoInfierno = false; //<--- Añadido por Marcos Solano
            this.cerrarInventario();
            this.scene.launch('menu-principal', { tablero: this });
            this.scene.sleep();
        });

        this.objetosHUD.push(boton);

        //botón apuestas
        const botonApuestas = this.add.text(150, 500, 'Apuestas', {
            fontSize: '10px',
            fontFamily: 'Isometra',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 20, y: 10 }
        });

        botonApuestas.setOrigin(0.5);
        botonApuestas.setInteractive({ useHandCursor: true });

        botonApuestas.on('pointerover', () =>
        {
            botonApuestas.setStyle({
                color: '#000000',
                backgroundColor: '#ff0000'
            });
        });

        botonApuestas.on('pointerout', () =>
        {
            botonApuestas.setStyle({
                color: '#000000',
                backgroundColor: '#ffffff'
            });
        });

       
        botonApuestas.on('pointerdown', () =>
        {
            if (this.tirandoDado || this.transicionActiva)
            {
                return;
            }

            this.cerrarInventario();

            this.fundidoSalida(() =>
            {
                this.scene.launch('apuestas', { tablero: this });
                this.scene.pause();
            });
        });


        this.objetosHUD.push(botonApuestas);

        //botón tienda
        const botonTienda = this.add.text(60, 500, 'TIENDA', {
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
            if (this.tirandoDado || this.transicionActiva)
            {
                return;
            }

            this.cerrarInventario();

            this.fundidoSalida(() =>
            {
                this.scene.launch('tienda', { tablero: this });
                this.scene.pause();
            });
        });


        this.objetosHUD.push(botonTienda);

        //botón mochila
        const botonInventario = this.add.text(250, 500, 'MOCHILA', {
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

        this.mostrarAvisoTurno();

        //asignar qué dibuja cada cámara
        this.cameras.main.ignore(this.objetosHUD);
        this.hudCam.ignore(this.objetosMundo);

        if (variablesSingleton.ModoInfierno)
        {
            if (!this.scene.isActive('overlay-infierno'))
            {
                this.scene.launch('overlay-infierno');
            }

            this.scene.bringToTop('overlay-infierno');
        }



        if (variablesSingleton.ModoInfierno)
        {
            console.log('ACTIVANDO OVERLAY INFERNAL');

            if (!this.scene.isActive('overlay-infierno'))
            {
                this.scene.launch('overlay-infierno');
            }

            this.scene.bringToTop('overlay-infierno');
        }

       

    }

    obtenerJugadorActual()
    {
        return this.jugadores[this.turnoActual];
    }

    obtenerEsperanzaVida()
    {
        return this.jugadores[this.turnoActual].esperanzaVida;
    }

    establecerEsperanzaVida(nuevaVida)
    {
        this.jugadores[this.turnoActual].esperanzaVida = nuevaVida;
        variablesSingleton.actualizarIndicadoresVida();
    }

    obtenerInventario()
    {
        return this.jugadores[this.turnoActual].inventario;
    }

    cambiarTurno()
    {
        this.turnoActual = (this.turnoActual + 1) % this.jugadores.length;

        this.jugadorActual = this.jugadores[this.turnoActual];
        variablesSingleton.jugadorActual = this.jugadorActual;

        this.jugadorActual.ruletaRusaBloqueada = false;
        this.jugadorActual.ruletaBloqueada = false;
        
        variablesSingleton.actualizarIndicadoresVida();
        this.resaltarCasilla();
        
        //Centrar la cámara en el jugador de turno
        const sprite = this.jugadorActual.sprite;
        this.cameras.main.centerOn(sprite.x, sprite.y);

        //Actualizar los colores para mostrar quién juega
        this.jugadores.forEach((j, i) => 
        {
            if (i === this.turnoActual) 
            {
                //El jugador activo recupera su tinte base
                j.sprite.setTint(this.tintesJugador[i]);
            }
            else 
            {
                //El jugador inactivo se ve gris oscuro
                j.sprite.setTint(0x555555);
            }
        });

        //Liberar los estados de bloqueo
        this.tirandoDado = false;
        this.esperandoEleccion = false;
        this.mostrarAvisoTurno();
    }

    mostrarAvisoTurno()
    {
        const colorHex = '#' + this.jugadorActual.color.toString(16).padStart(6, '0');

        const aviso = this.add.text(
            this.scale.width / 2,
            this.scale.height / 2,
            'TURNO DEL JUGADOR ' + this.jugadorActual.id,
            {
                fontSize: '50px',
                fontFamily: 'Isometra',
                color: colorHex,
                backgroundColor: '#ffffff',
                padding: { x: 30, y: 15 },
                stroke: '#000000',
                strokeThickness: 4
            }
        );
        aviso.setOrigin(0.5);
        aviso.setDepth(300);
        aviso.setScale(0);

        //Meter en objetos del hud
        this.objetosHUD.push(aviso);
        this.cameras.main.ignore(aviso);

        this.tweens.add({
            targets: aviso,
            scale: 1,
            duration: 300,
            ease: 'Back.easeOut',
            onComplete: () =>
            {
                this.time.delayedCall(700, () =>
                {
                    this.tweens.add({
                        targets: aviso,
                        alpha: 0,
                        duration: 300,
                        onComplete: () =>
                        {
                            //Quitar de elementos del hud
                            const indice = this.objetosHUD.indexOf(aviso);
                            if (indice > -1) this.objetosHUD.splice(indice, 1);
                            aviso.destroy();
                        }
                    });
                });
            }
        });
    }

    comprobarCasillaJugador(tipo, casilla)
    {
        if (tipo == 1) return this.casillaMinijuego();
        else if (tipo == 2) return this.casillaPerderVida();
        else if (tipo == 3) return this.casillaGanar();
        else if (tipo == 4) return this.casillaRetroceso();
        else if (tipo == 5) return this.casillaPareja(casilla);
        else if (tipo == 6) return this.casillaIntercambio();

        return false;
    }

    casillaMinijuego()
    {
        let numAleatorio = Phaser.Math.Between(0, 5);
        let escenaMinijuego = '';
        let nombreMinijuego = '';

        switch (numAleatorio)
        {
            case 0:
                escenaMinijuego = 'pesca-minigame';
                nombreMinijuego = '¡PESCA!';
                break;
            case 1:
                escenaMinijuego = 'bomba-minigame';
                nombreMinijuego = '¡BOMBA!';
                break;
            case 2:
                escenaMinijuego = 'limpieza-minigame';
                nombreMinijuego = '¡LIMPIEZA!';
                break;
            case 3:
                escenaMinijuego = 'kendama-minigame';
                nombreMinijuego = '¡KENDAMA!';
                break;
            case 4:
                escenaMinijuego = 'shooter-minigame';
                nombreMinijuego = '¡DISPAROS!';
                break;
            case 5:
                escenaMinijuego = 'profesor-minigame';
                nombreMinijuego = '¡EL PROFESOR!';
                break;
            default:
                console.log("TIPO DE CASILLA DESCONOCIDO");
                break;
        }

        const textoMinijuego = this.add.text(480, 200, nombreMinijuego, {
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

        this.esperandoMinijuego = true;

        this.time.delayedCall(1000, () =>
        {
            textoMinijuego.destroy();
            this.scene.launch(escenaMinijuego, { tablero: this });
            this.scene.sleep();
        });

        return true;
    }

    casillaPerderVida()
    {
        const PERDIDA_VIDA_ROJA = 30;

        variablesSingleton.modificarVida(-PERDIDA_VIDA_ROJA);

        console.log("pierdes vida");

        const textoPerderVida = this.add.text(480, 200, '-' + PERDIDA_VIDA_ROJA + ' AÑOS', {
            fontSize: '40px',
            fontFamily: 'Isometra',
            color: '#ff0000',
            backgroundColor: '#000000cc',
            padding: { x: 20, y: 10 }
        });

        textoPerderVida.setOrigin(0.5);
        textoPerderVida.setDepth(100);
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

        this.time.delayedCall(1000, () => this.cambiarTurno());

        return true;
    }

    casillaGanar()
    {
        const textoGanar = this.add.text(480, 270, '¡HAS GANADO!', {
            fontSize: '50px',
            fontFamily: 'Isometra',
            color: '#ffff00',
            backgroundColor: '#000000cc',
            padding: { x: 20, y: 10 }
        });

        textoGanar.setOrigin(0.5);
        textoGanar.setDepth(100);
        textoGanar.setScale(0);

        this.objetosHUD.push(textoGanar);
        this.cameras.main.ignore(textoGanar);

        this.tweens.add({
            targets: textoGanar,
            scale: 1,
            duration: 500,
            ease: 'Back.easeOut'
        });

        this.time.delayedCall(2000, () =>
        {
            //CORREGIDO LO DE LA ESCENA DE VICTORIA
            this.scene.start('escena-victoria', { jugadorGanador: this.jugadorActual });
        });

        return true;
    }

    casillaRetroceso()
    {
        this.jugadorActual.posicion = 0;
        this.actualizarPosicionJugador();

        const textoVuelta = this.add.text(480, 200, '¡VUELTA AL INICIO!', {
            fontSize: '40px',
            fontFamily: 'Isometra',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 20, y: 10 }
        });
        textoVuelta.setOrigin(0.5);
        textoVuelta.setDepth(100);
        this.objetosHUD.push(textoVuelta);
        this.cameras.main.ignore(textoVuelta);

        this.tweens.add({
            targets: textoVuelta,
            y: 150,
            alpha: 0,
            duration: 1500,
            ease: 'Cubic.easeOut',
            onComplete: () => textoVuelta.destroy()
        });

        this.time.delayedCall(1000, () => this.cambiarTurno());
        return true;
    }

    casillaPareja(casilla)
    {
        if (casilla.pareja !== undefined)
        {
            this.jugadorActual.posicion = casilla.pareja;
            this.actualizarPosicionJugador();
        }

        const textoPareja = this.add.text(480, 200, '¡TELETRANSPORTE!', {
            fontSize: '40px',
            fontFamily: 'Isometra',
            color: '#ffffff',
            backgroundColor: '#0000ff',
            padding: { x: 20, y: 10 }
        });
        textoPareja.setOrigin(0.5);
        textoPareja.setDepth(100);
        this.objetosHUD.push(textoPareja);
        this.cameras.main.ignore(textoPareja);

        this.tweens.add({
            targets: textoPareja,
            y: 150,
            alpha: 0,
            duration: 1500,
            ease: 'Cubic.easeOut',
            onComplete: () => textoPareja.destroy()
        });

        this.time.delayedCall(1000, () => this.cambiarTurno());
        return true;
    }

    casillaIntercambio()
    {
        //Calcular el índice del otro jugador
        const indiceOtro = (this.turnoActual + 1) % this.jugadores.length;
        const otroJugador = this.jugadores[indiceOtro];

        //Intercambiar posiciones
        const posTemp = this.jugadorActual.posicion;
        this.jugadorActual.posicion = otroJugador.posicion;
        otroJugador.posicion = posTemp;

        //Actualizar los sprites de ambos
        this.actualizarPosicionJugador();
        const casillaOtro = this.nodos[otroJugador.posicion];
        otroJugador.sprite.setPosition(casillaOtro.x, casillaOtro.y);

        const textoIntercambio = this.add.text(480, 200, '¡INTERCAMBIO!', {
            fontSize: '40px',
            fontFamily: 'Isometra',
            color: '#ffffff',
            backgroundColor: '#800080',
            padding: { x: 20, y: 10 }
        });
        textoIntercambio.setOrigin(0.5);
        textoIntercambio.setDepth(100);
        this.objetosHUD.push(textoIntercambio);
        this.cameras.main.ignore(textoIntercambio);

        this.tweens.add({
            targets: textoIntercambio,
            y: 150,
            alpha: 0,
            duration: 1500,
            ease: 'Cubic.easeOut',
            onComplete: () => textoIntercambio.destroy()
        });

        this.time.delayedCall(1000, () => this.cambiarTurno());
        return true;
    }

    //oculto el arriesga dado cuando se activa el modo infierno
    //AHORa lo bloqueo no lo oculto, como en la tienda vaya
    ocultarArriesgaDado()
    {
        this.arriesgaDado.setVisible(true);
        this.arriesgaDado.disableInteractive();

        //convierto la imagen a escala de grises
        const claveGris = this.arriesgaDado.texture.key + '-gris';

        if (!this.textures.exists(claveGris))
        {
            const original = this.arriesgaDado.texture.getSourceImage();

            const textura = this.textures.createCanvas(
                claveGris,
                original.width,
                original.height
            );

            const contexto = textura.getContext();
            contexto.filter = 'grayscale(100%)';
            contexto.drawImage(original, 0, 0);
            textura.refresh();
        }

        //aplico la textura gris y reduzco la opacidad
        this.arriesgaDado.clearTint();
        this.arriesgaDado.setTexture(claveGris);
        this.arriesgaDado.setAlpha(0.65);

        //texto bloqueado tambien en gris
        this.textoArriesga.setVisible(true);
        this.textoArriesga.setText('BLOQUEADO');
        this.textoArriesga.setColor('#888888');
    }



    //ambos dados utilizan el mismo método y la misma animación
    tirarDado(arriesgar = false, dadoEspecial = false, indiceObjeto = -1)
    {
        
        if (this.tirandoDado || this.esperandoEleccion) return;
        if (arriesgar && variablesSingleton.ModoInfierno) return;

        this.tirandoDado = true;

        let resultado;

        if (dadoEspecial)
        {
            //dado especial del 1 al 3
            resultado = Phaser.Math.Between(1, 3);

            //consumo el objeto al utilizarlo
            if (indiceObjeto >= 0)
            {
                this.jugadorActual.inventario.eliminarObjeto(indiceObjeto);
            }

            this.cerrarInventario();
        }
        else if (arriesgar)
        {
            const probabilidad = Math.random();

            if (probabilidad < 0.5)
            {
                //50% de obtener un 4 y activar el modo infierno
                resultado = 4;
            }
            else if (probabilidad < 0.75)
            {
                //25% de obtener un 6
                resultado = 6;
            }
            else
            {
                //25% de obtener un 7
                resultado = 7;
            }
        }
        else
        {
            //dado normal del 1 al 6 sin el 4
            const carasNormal = [1, 2, 3, 5, 6];
            resultado = Phaser.Utils.Array.GetRandom(carasNormal);
        }

        const NUM_CAMBIOS_CARA = 20;
        let cambios = 0;
        const animacion = { progreso: 0 };

        this.dado.setVisible(true);
        this.dado.setTexture('dado1');
        this.dado.setTint((arriesgar || dadoEspecial) ? 0xff3333 : 0xffffff);
        this.dado.setAngle(0);

        this.tweens.add({
            targets: animacion,
            progreso: NUM_CAMBIOS_CARA,
            duration: 2000,
            ease: 'Linear',

            onUpdate: () =>
            {
                const nuevoCambio = Math.floor(animacion.progreso);

                if (nuevoCambio > cambios)
                {
                    cambios = nuevoCambio;

                     let caraAleatoria;
                    if (dadoEspecial)
                    {
                        caraAleatoria = Phaser.Math.Between(1, 3);
                    }
                    else if (arriesgar)
                    {
                        caraAleatoria = Phaser.Math.Between(1, 6);
                    }
                    else
                    {
                        // 🆕 dado normal: animación sin 4
                        caraAleatoria = Phaser.Utils.Array.GetRandom([1, 2, 3, 5, 6]);
                    }

                    this.dado.setTexture('dado' + caraAleatoria);
                }
            },

            onComplete: () =>
            {
                this.dado.setTexture('dado' + Math.min(resultado, 6));
                this.dado.rotation = 0;

                let textoSiete = null;

                if (resultado === 7)
                {
                    //represento el siete con un número hasta tener su textura
                    textoSiete = this.add.text(480, 120, '7', {
                        fontFamily: 'Isometra',
                        fontSize: '75px',
                        color: '#ff3333',
                        stroke: '#000000',
                        strokeThickness: 6
                    }).setOrigin(0.5).setDepth(101);

                    this.cameras.main.ignore(textoSiete);
                }

                if (arriesgar && resultado === 4)
                {
                    variablesSingleton.ModoInfierno = true;
                    this.actualizarFondoTablero();
                    this.ocultarArriesgaDado();

                    const textoInfierno = this.add.text(
                        480,
                        200,
                        '¡HAS SACADO UN 4!\n¡TODOS LOS JUGADORES\nENTRÁIS EN MODO INFIERNO!',
                        {
                            fontSize: '28px',
                            fontFamily: 'Isometra',
                            color: '#ff3333',
                            backgroundColor: '#000000cc',
                            padding: { x: 20, y: 10 },
                            align: 'center'
                        }
                    );

                    textoInfierno.setOrigin(0.5);
                    textoInfierno.setDepth(100);
                    textoInfierno.setScale(0);

                    this.objetosHUD.push(textoInfierno);
                    this.cameras.main.ignore(textoInfierno);

                    //aparición con rebote
                    this.tweens.add({
                        targets: textoInfierno,
                        scale: 1,
                        duration: 400,
                        ease: 'Back.easeOut'
                    });

                    //desaparece transcurridos unos segundos
                    this.time.delayedCall(2500, () =>
                    {
                        this.tweens.add({
                            targets: textoInfierno,
                            alpha: 0,
                            duration: 500,
                            ease: 'Cubic.easeOut',
                            onComplete: () =>
                            {
                                const idx = this.objetosHUD.indexOf(textoInfierno);
                                if (idx > -1) this.objetosHUD.splice(idx, 1);
                                textoInfierno.destroy();
                            }
                        });
                    });
                }

                console.log('Dado:', resultado);

                this.time.delayedCall(650, () =>
                {
                    this.dado.setVisible(false);

                    if (textoSiete)
                    {
                        textoSiete.destroy();
                    }

                    this.moverJugador(resultado);
                });

                //cada tirada consume años de vida según el resultado
                variablesSingleton.modificarVida(-resultado);
            }
        });

        //reutilizo el giro del dado original
        this.tweens.add({
            targets: this.dado,
            rotation: Math.PI * 4,
            duration: 2000,
            ease: 'Cubic.easeOut'
        });
    }

    moverJugador(pasosRestantes)
    {
        const casillaActual = this.nodos[this.jugadorActual.posicion];

        if (pasosRestantes <= 0 || casillaActual.tipo === 3 || casillaActual.siguientes.length === 0)
        {
            const bloqueado = this.comprobarCasillaJugador(casillaActual.tipo, casillaActual);

            if (!bloqueado) this.time.delayedCall(800, () => this.cambiarTurno());

            return;
        }

        const opciones = casillaActual.siguientes;

        if (opciones.length === 1)
        {
            this.jugadorActual.posicion = opciones[0];
            this.actualizarPosicionJugador();

            this.time.delayedCall(300, () =>this.moverJugador(pasosRestantes - 1));
        }
        else
        {
            this.mostrarEleccion(opciones, pasosRestantes);
        }
    }

    actualizarPosicionJugador()
    {
        const casilla = this.nodos[this.jugadorActual.posicion];
        const sprite = this.jugadorActual.sprite;

        const diferenciaX = casilla.x - sprite.x;
        const diferenciaY = casilla.y - sprite.y;

        if (Math.abs(diferenciaX) > Math.abs(diferenciaY))
        {
            if (diferenciaX > 0)
                sprite.play('caminar-derecha', true);
            else
                sprite.play('caminar-izquierda', true);
        }
        else
        {
            sprite.play('caminar-frente', true);
        }

        sprite.setPosition(casilla.x, casilla.y);
        this.resaltarCasilla();

        if (!this.arrastrando)
        {
            this.cameras.main.pan(casilla.x, casilla.y, 500, 'Sine.easeInOut');
        }
    }

    mostrarEleccion(opciones, pasosRestantes)
    {
        this.esperandoEleccion = true;

        this.textoEleccion = this.add.text(480, 40, '¿A DÓNDE QUIERES IR?', {
            fontSize: '22px',
            fontFamily: 'Isometra',
            color: '#ffffff',
            backgroundColor: '#000000cc',
            padding: { x: 15, y: 6 }
        });

        this.textoEleccion.setOrigin(0.5);
        this.textoEleccion.setDepth(30);
        this.objetosHUD.push(this.textoEleccion);
        this.cameras.main.ignore(this.textoEleccion);

        opciones.forEach(i =>
        {
            const casilla = this.nodos[i];

            const marcador = this.add.circle(
                casilla.x, casilla.y, 20, 0x00aaff, 0.35
            );

            marcador.setStrokeStyle(3, 0x00aaff);
            marcador.setDepth(5);
            marcador.setInteractive({ useHandCursor: true });

            this.objetosMundo.push(marcador);
            this.hudCam.ignore(marcador);

            const tweenMarcador = this.tweens.add({
                targets: marcador,
                scale: { from: 1, to: 1.25 },
                duration: 500,
                yoyo: true,
                repeat: -1
            });

            marcador.on('pointerdown', () =>
            {
                this.elegirDireccion(i, pasosRestantes);
            });

            this.marcadoresEleccion.push({
                marcador,
                tween: tweenMarcador
            });
        });
    }

    elegirDireccion(i, pasosRestantes)
    {
        this.marcadoresEleccion.forEach(m =>
        {
            m.tween.stop();
            m.marcador.destroy();
        });

        this.marcadoresEleccion = [];

        if (this.textoEleccion)
        {
            this.textoEleccion.destroy();
            this.textoEleccion = null;
        }

        this.esperandoEleccion = false;
        this.jugadorActual.posicion = i;
        this.actualizarPosicionJugador();

        this.time.delayedCall(300, () => this.moverJugador(pasosRestantes - 1));
    }

    resaltarCasilla()
    {
        if (this.tweenCasilla) this.tweenCasilla.stop();

        this.nodos.forEach(casilla => casilla.rectangle.setAlpha(1));

        const casillaActual = this.nodos[this.jugadorActual.posicion].rectangle;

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
            this.cerrarInventario();
            return;
        }

        //creo el panel de la mochila
        this.panelInventario = this.add.container(480, 270);
        this.panelInventario.setDepth(10);
        this.objetosHUD.push(this.panelInventario);
        this.cameras.main.ignore(this.panelInventario);

        //fondo marrón del inventario
        const fondo = this.add.rectangle(0, 0, 500, 350, 0x8B5A2B);
        fondo.setStrokeStyle(3, 0xffffff);

        const titulo = this.add.text(0, -145, 'INVENTARIO', {
            fontSize: '28px',
            fontFamily: 'Isometra',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.panelInventario.add([fondo, titulo]);

        const objetos = this.jugadorActual.inventario.obtenerObjetos();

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
            objetos.forEach((objeto, indice) =>
            {
                const x = -150 + indice * 150;
                const y = -20;

                const imagen = this.add.image(x, y, objeto.textura);
                imagen.setScale(55 / Math.max(imagen.width, imagen.height));
                imagen.setInteractive({ useHandCursor: true });

                //muestro la leyenda al pasar el ratón sobre el objeto
                this.leyenda.agregar(
                    imagen,
                    objeto.nombre + '\n' + (objeto.descripcion || 'Sin descripción')
                );

                imagen.on('pointerdown', () =>
                {
                    this.leyenda.ocultar();
                    this.usarObjeto(objeto, indice);
                });

                const texto = this.add.text(x, y + 38, objeto.nombre, {
                    fontSize: '12px',
                    fontFamily: 'Isometra',
                    color: '#ffffff'
                }).setOrigin(0.5);

                this.panelInventario.add([imagen, texto]);
            });
        }
    }

    cerrarInventario()
    {
        //oculto la leyenda antes de cerrar la mochila
        this.leyenda.ocultar();

        if (this.panelInventario)
        {
            this.panelInventario.destroy();
            this.panelInventario = null;
        }
    }

    usarObjeto(objeto, indice)
    {
        if (objeto.efecto == 'moneda')
        {
            this.lanzarMoneda(objeto, indice);
        }
        else if (objeto.id == 'dado-maldito')
        {
            //utilizo el dado especial rojo desde la mochila
            this.tirarDado(false, true, indice);
        }
        else if (objeto.id == 'dado-blanco')
        {
            //elimino el dado blanco sin hacer nada
            this.jugadorActual.inventario.eliminarObjeto(indice);
            this.cerrarInventario();
        }
    }

    lanzarMoneda(objeto, indice)
    {
        if (this.monedaGirando)
        {
            return;
        }

        this.monedaGirando = true;

        const resultadoMoneda = Phaser.Math.Between(1, 2);

        this.cerrarInventario();

        //oscurezco el tablero durante la animación
        const fondo = this.add.rectangle(
            480, 270, 960, 540, 0x000000, 0.65
        ).setDepth(20).setInteractive();

        const moneda = this.add.sprite(480, 240, 'goldcoin-1');
        moneda.setScale(3);
        moneda.setDepth(21);

        this.cameras.main.ignore(fondo);
        this.cameras.main.ignore(moneda);

        moneda.play('girar-moneda');

        moneda.once('animationcomplete', () =>
        {
            let cantidad = objeto.cantidad;
            let resultado;
            let color;

            if (resultadoMoneda == 1)
            {
                moneda.setTexture('goldcoin-heads');
                resultado = 'CARA: +' + cantidad + ' AÑOS';
                color = '#108510';
                variablesSingleton.modificarVida(cantidad);
            }
            else
            {
                moneda.setTexture('goldcoin-tails');
                cantidad = 0;
                resultado = 'FALLO';
                color = '#ff4444';
            }

            this.jugadorActual.inventario.eliminarObjeto(indice);

            const texto = this.add.text(480, 370, resultado, {
                fontFamily: 'Isometra',
                fontSize: '28px',
                color: color
            });

            texto.setOrigin(0.5);
            texto.setDepth(21);
            this.cameras.main.ignore(texto);

            this.time.delayedCall(1500, () =>
            {
                moneda.destroy();
                texto.destroy();
                fondo.destroy();

                this.monedaGirando = false;
            });
        });
    }

    fundidoSalida(accion)
    {
        //evito varias transiciones simultáneas
        if (this.transicionActiva)
        {
            return;
        }

        this.transicionActiva = true;

        //oscurezco las dos cámaras del tablero
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.hudCam.fadeOut(500, 0, 0, 0);

        //espero a que termine el fundido
        this.cameras.main.once('camerafadeoutcomplete', () =>
        {
            accion();
            this.transicionActiva = false;
        });
    }

    fundidoEntrada()
    {
        //vuelvo a mostrar el tablero y la interfaz
        this.cameras.main.fadeIn(450, 0, 0, 0);
        this.hudCam.fadeIn(450, 0, 0, 0);
    }

    actualizarFondoTablero()
    {
        const textura = variablesSingleton.ModoInfierno
            ? 'fondo-tablero-infierno'
            : 'fondo-tablero';

        this.fondoTablero.setTexture(textura);
    }

    calcularZoomMinimo()
    {
        if (!this.anchoFondo || !this.altoFondo) return 0.2;

        return Math.max(
            this.scale.width  / this.anchoFondo,
            this.scale.height / this.altoFondo
        );
    }
}