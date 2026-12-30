class VariablesGlobales
{
    ModoInfierno = false;
    MinijuegosDebug = false;
    jugadorActual = null;
    tableroActual = null;
    partidaTerminada = false;
    indicadoresVida = [];
    //sonidos y música
    VolumenMusica = 0.3;
    VolumenEfectos = 0.8;

    crearIndicadorVida(scene, color)
    {
        let vidaActual = 100;
        if (this.jugadorActual !== null) 
        {
            vidaActual = this.jugadorActual.esperanzaVida;
        }

        scene.textoVidaHUD = scene.add.text(30, 30, 'ESPERANZA DE VIDA: ', {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: color
        });
        scene.textoVidaHUD.setDepth(100);

        let colorTexto = '#ff0000';
        if (this.jugadorActual !== null)
        {
            colorTexto = '#' + this.jugadorActual.color.toString(16).padStart(6, '0');
        }

        //muestro los años que tiene el jugador al abrir la tienda
        scene.textoVida = scene.add.text(235, 50, String(vidaActual), {
            fontSize: '25px',
            fontFamily: 'Isometra',
            color: colorTexto
        });
        scene.textoVida.setDepth(100);

        //Una barra para el fondo de la barra roja
        scene.barraFondo = scene.add.rectangle(30, 60, 200, 15, 0x000000).setOrigin(0).setDepth(100);

        //la barra roja ocupa la parte de vida que le queda al jugador
        const ancho = 200 * vidaActual / 100;
        let colorBarra = 0xff0000; //Por defecto es roja
        //Cambiar de color la barra a la del jugador
        if (this.jugadorActual !== null)
        {
            colorBarra = this.jugadorActual.color;
        }

        scene.barraVida = scene.add.rectangle(30, 60, ancho, 15, colorBarra).setOrigin(0);
        scene.barraVida.setDepth(100);

        const indicador = {
            texto: scene.textoVida,
            barra: scene.barraVida,
            escena: scene
        };
        this.indicadoresVida.push(indicador);

        // Limpiar el indicador al salir del minijuego
        scene.events.once('shutdown', () => {
            this.indicadoresVida = this.indicadoresVida.filter(i => i !== indicador);
        });

        if (scene.textures.exists('viñetaDaño'))
        {
            scene.efectoDaño = scene.add.image(0, 0, 'viñetaDaño');
            scene.efectoDaño.setOrigin(0, 0);
            scene.efectoDaño.setDisplaySize(scene.scale.width, scene.scale.height);
            scene.efectoDaño.setAlpha(0);
            scene.efectoDaño.setDepth(150);

            //Si existe una cámara para objetos de ui (tablero) se mete en esa
            if (Array.isArray(scene.objetosHUD))
            {
                scene.objetosHUD.push(scene.efectoDaño);
            }
        }
    }

    modificarVida(cant)
    {
        console.log("Modificando vida:", cant);

        if (this.jugadorActual === null) return;
        if (cant > 0 && this.jugadorActual.esperanzaVida == 100) return;

        //Calcular la vida nueva primero
        const vidaCalculada = this.jugadorActual.esperanzaVida + cant;

        if (vidaCalculada > 100)
        {
            this.jugadorActual.esperanzaVida = 100;
        }
        else if (vidaCalculada < 0)
        {
            this.jugadorActual.esperanzaVida = 0;
        }
        else
        {
            this.jugadorActual.esperanzaVida = vidaCalculada;
        }

        const ancho = 200 * this.jugadorActual.esperanzaVida / 100;

        this.indicadoresVida.forEach(indicador => {
            indicador.texto.setText(String(this.jugadorActual.esperanzaVida));
            indicador.barra.width = ancho;

            if (indicador.escena.sys.isActive()) {
                this.animacionLatido(indicador);
                this.animacionDaño(indicador, cant);
            }
        });

        if (this.jugadorActual.esperanzaVida <= 0)
        {
            const jugadorPerdedor = this.jugadorActual;
            const jugadorGanador = this.tableroActual.jugadores.find(
                jugador => jugador !== jugadorPerdedor
            );

            this.finalizarPartida('game-over', { jugadorPerdedor, jugadorGanador });
        }
    }

    actualizarIndicadoresVida()
    {
        if (this.jugadorActual === null) return;

        const vida = this.jugadorActual.esperanzaVida;
        const ancho = 200 * vida / 100;
        const colorBarra = this.jugadorActual.color;
        const colorTexto = '#' + this.jugadorActual.color.toString(16).padStart(6, '0');

        this.indicadoresVida.forEach(indicador => 
        {
            indicador.texto.setText(String(vida));
            indicador.texto.setColor(colorTexto); 
            indicador.barra.width = ancho;
            indicador.barra.fillColor = colorBarra;
        });
    }

    animacionLatido(indicador)
    {
        indicador.texto.scene.tweens.add({
            targets: indicador.texto,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 200,
            yoyo: true,
            ease: 'Sine.easeInOut'
        });
    }

    animacionDaño(indicador, cant)
    {
        const scene = indicador.texto.scene;

        if (scene.efectoDaño)
        {
            scene.tweens.killTweensOf(scene.efectoDaño);
            scene.efectoDaño.alpha = 0;

            if (cant < 0)
            {
                scene.efectoDaño.setTint(0x880000);
            }
            else
            {
                //se debería volver verde pero hace algo raro jaja
                scene.efectoDaño.setTint(0x22aa22);
            }

            scene.tweens.add({
                targets: scene.efectoDaño,
                alpha: 1,
                duration: 200,
                yoyo: true,
                ease: 'Sine.easeInOut',
                onComplete: () => scene.efectoDaño.alpha = 0
            });
        }
    }

    finalizarPartida(escenaFinal, datos)
    {
        if (this.partidaTerminada) return;
        this.partidaTerminada = true;

        const gestor = this.tableroActual.scene;

        this.tableroActual.game.scene.getScenes(false).forEach(escena =>
        {
            const key = escena.sys.settings.key;
            if (key === 'tablero-principal') return;

            if (gestor.isActive(key) || gestor.isPaused(key) || gestor.isSleeping(key))
            {
                gestor.stop(key);
            }
        });

        //start desde el tablero: lo para y abre la escena final
        gestor.start(escenaFinal, datos);
    }

    volverAlTablero(scene)
    {
        if (this.partidaTerminada) return;

        const tablero = scene.scene.get('tablero-principal');
        const estado = tablero.sys.settings.status;

        if (estado === Phaser.Scenes.SLEEPING) 
        {
            scene.scene.wake('tablero-principal');
            scene.scene.stop();
        } 
        else if (estado === Phaser.Scenes.PAUSED) 
        {
            scene.scene.resume('tablero-principal');
            scene.scene.stop();
        }
        else scene.scene.start('tablero-principal');
    }
}

export const variablesSingleton = new VariablesGlobales();