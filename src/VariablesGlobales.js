 class VariablesGlobales
{
    ModoInfierno = false;
    MinijuegosDebug = false;
    EsperanzaVida = 100;
    indicadoresVida = [];
    MinijuegosDebug = false;
    InventarioLleno = false;

    crearIndicadorVida(scene, color)
    {
        const textoVidaHUD = scene.add.text(30, 30, 'ESPERANZA DE VIDA: ', {
            fontSize: '20px',
            fontFamily: 'Isometra',
            color: color
        });

        textoVidaHUD.setDepth(100);

        //muestro los años que tiene el jugador al abrir la tienda
        scene.textoVida = scene.add.text(235, 50, String(this.EsperanzaVida), {
            fontSize: '25px',
            fontFamily: 'Isometra',
            color: '#fc3636'
        });
        scene.textoVida.setDepth(100);

        //la barra roja ocupa la parte de vida que le queda al jugador
        const ancho = 200 * this.EsperanzaVida / 100;
        scene.barraVida = scene.add.rectangle(30, 60, ancho, 15, 0xff0000).setOrigin(0);
        scene.barraVida.setDepth(100);

        const indicador = {
            texto: scene.textoVida,
            barra: scene.barraVida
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
        }
    }

    modificarVida(cant)
    {
        console.log("Modificando vida:", cant);

            if (this.EsperanzaVida + cant > 100)
            {
                this.EsperanzaVida = 100;
            }
            else if (this.EsperanzaVida - cant < 0)
            {
                this.EsperanzaVida = 0;
            }
            else
            {
                this.EsperanzaVida += cant;
            }

            const ancho = 200 * this.EsperanzaVida / 100;

            this.indicadoresVida.forEach(indicador => {
                indicador.texto.setText(String(this.EsperanzaVida));
                indicador.barra.width = ancho;
                this.animacionLatido(indicador);
                this.animacionDaño(indicador, cant);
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

            if (cant < 0)
            {
                scene.efectoDaño.clearTint(); 
            }
            else
            {
                //se debería volver verde pero hace algo raro jaja
                scene.efectoDaño.setTint(0x00ff00);
            }

            scene.tweens.add({
                targets: scene.efectoDaño,
                alpha: 1,
                duration: 100,
                yoyo: true,
                ease: 'Sine.easeInOut'
            });
        }
    }

    volverAlTablero(scene)
    {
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