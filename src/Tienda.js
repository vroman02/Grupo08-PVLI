import {variablesSingleton} from "./VariablesGlobales.js";
import OBJETOS_TIENDA from "./ObjetosTienda.js";
import Leyenda from "./Leyenda.js";

export default class Tienda extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'tienda' });
    }

    init(datos = {})
    {
        //guardo el tablero para usar los años de vida de la partida
        this.tablero = datos.tablero;

        //cada vez que entro en la tienda se puede hacer una compra
        this.compraHecha = false;
    }

    preload()
    {
        //fondo y personaje de la tienda
        this.load.image('tienda-fondo', 'assets/shop/fondotienda.png');
        this.load.image('tienda-personaje', 'assets/shop/personajeTienda.png');

        //imágenes de los objetos
        this.load.image('tienda-izquierda', 'assets/shop/dadoIzq.png');
        this.load.image('tienda-derecha', 'assets/shop/DadoDer.png');

        //cargo todos los fotogramas de la moneda
        for (let i = 1; i <= 6; i++)
        {
            this.load.image('goldcoin-' + i, 'assets/coin/goldcoin-' + i + '.png');
        }

        //y las 2 caras de la moneda
        this.load.image('goldcoin-heads', 'assets/coin/goldcoin-heads.png');
        this.load.image('goldcoin-tails', 'assets/coin/goldcoin-tails.png');

        //sonidos 
        this.load.audio('sonido-compra', 'assets/sounds/compra.mp3')
    }

    create()
    {
        //pongo la tienda por delante del tablero
        this.scene.bringToTop();
        this.cameras.main.setBackgroundColor('#241b18');

        //muestro la tienda con el fundido
        this.cameras.main.fadeIn(450, 0, 0, 0);

        const { width, height } = this.scale;

        //centro el fondo y hago que ocupe toda la pantalla del juego
        if (this.textures.exists('tienda-fondo'))
        {
            this.add.image(width / 2, height / 2, 'tienda-fondo')
                .setDisplaySize(width, height);
        }

        //botón volver abajo a la derecha
        const volver = this.add.text(width - 24, height - 20, 'VOLVER', {
            fontFamily: 'Isometra',
            fontSize: '20px',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 12, y: 6 }
        }).setOrigin(1).setDepth(1).setInteractive({ useHandCursor: true });

        //reanudo el tablero que se quedó pausado al entrar y cierro la tienda
        volver.once('pointerdown', () =>
        {
            if (this.leyenda != null)
            {
                this.leyenda.ocultar();
            }

            this.scene.stop();
            this.scene.resume('tablero-principal');
            this.tablero.fundidoEntrada();
        });


        if (!this.tablero)
        {
            return;
        }

        //centro el personaje abajo y lo escalo para que quepa entero
        const personaje = this.add.image(width / 2, height - 12, 'tienda-personaje')
            .setOrigin(0.5, 1);

        personaje.setScale(Math.min(
            width * 0.95 / personaje.width,
            height * 0.88 / personaje.height
        ));

        this.crearIndicadorVida();

        //este texto se muestra si no hay años o espacio suficiente
        this.mensaje = this.add.text(width / 2, height - 22, '', {
            fontFamily: 'Isometra',
            fontSize: '18px',
            color: '#ffffff',
            backgroundColor: '#241b18',
            padding: { x: 10, y: 5 }
        }).setOrigin(0.5, 1).setVisible(false);

        //creo la leyenda de los objetos
        this.leyenda = new Leyenda(this);

        //elijo dos objetos aleatorios del catálogo
        const objetos = this.elegirObjetos();

        //posición de los dos objetos sobre las manos
        const alturaObjetos = height * 0.53;

        this.izquierda = this.crearObjeto(
            width * 0.22,
            alturaObjetos,
            objetos[0]
        );

        this.derecha = this.crearObjeto(
            width * 0.78,
            alturaObjetos,
            objetos[1]
        );

        //animación de la moneda
        if (!this.anims.exists('girar-moneda'))
        {
            this.anims.create({
                key: 'girar-moneda',
                frames: [
                    { key: 'goldcoin-1' },
                    { key: 'goldcoin-2' },
                    { key: 'goldcoin-3' },
                    { key: 'goldcoin-4' },
                    { key: 'goldcoin-5' },
                    { key: 'goldcoin-6' }
                ],
                frameRate: 12,
                repeat: 3
            });
        }
    }

    crearIndicadorVida()
    {
        this.add.rectangle(20, 20, 320, 65, 0xf5e7d3).setOrigin(0);

        variablesSingleton.crearIndicadorVida(this, '#000000');
    }

    crearObjeto(x, y, datos)
    {
        const precio = datos.precio;

        //pongo el objeto y ajusto su tamaño
        let textura = datos.textura;

        //uso una imagen provisional si todavía no he cargado la textura
        if (!this.textures.exists(textura))
        {
            textura = 'tienda-izquierda';
        }

        const imagen = this.add.image(x, y, textura);
        imagen.setScale(100 / Math.max(imagen.width, imagen.height));
        imagen.setInteractive({ useHandCursor: true });

        //muestro la leyenda al pasar el ratón
        this.leyenda.agregar(
            imagen,
            datos.nombre + '\n' + (datos.descripcion || '')
        );

        //cambio el color del objeto al pasar el ratón
        imagen.on('pointerover', () => {
            if (!this.compraHecha)
            {
                imagen.setTint(0xffcc00);
            }
        });

        imagen.on('pointerout', () => {
            imagen.clearTint();
        });

        //hago que los objetos floten un poco
        const movimiento = this.tweens.add({
            targets: imagen,
            y: imagen.y - 8,
            duration: 1200,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });

        //precio encima del objeto, en blanco y sin fondo
        const etiqueta = this.add.text(x, y - 65, `${precio} años`, {
            fontFamily: 'Isometra',
            fontSize: '24px',
            color: '#ffffff'
        }).setOrigin(0.5);

        //guardo los datos del objeto junto a su imagen y etiqueta
        const objeto = {
            ...datos,
            imagen,
            etiqueta,
            movimiento
        };

        //compro pulsando el objeto
        imagen.on('pointerdown', () => this.comprar(objeto));

        return objeto;
    }

    comprar(objeto)
    {
        //si ya he comprado un objeto no hago nada
        if (this.compraHecha) return;

        const tablero = this.tablero;
        const jugador = tablero.jugadorActual;

        //compruebo la variable global del inventario
        if (jugador.inventario.obtenerObjetos().length >= 3)
        {
            this.mensaje.setText('Inventario lleno (3/3)').setVisible(true);
            return;
        }

        //compruebo si tengo suficiente vida
        if (jugador.esperanzaVida < objeto.precio)
        {
            this.mensaje.setText('No tienes suficientes años de vida').setVisible(true);
            return;
        }

        //guardo el objeto antes de descontar los años
        const agregado = jugador.inventario.agregarObjeto({
            id: objeto.id,
            nombre: objeto.nombre,
            descripcion: objeto.descripcion,
            tipo: objeto.tipo,
            textura: objeto.textura,
            efecto: objeto.efecto,
            cantidad: objeto.cantidad
        });

        if (agregado === false)
        {
            this.mensaje.setText('Inventario lleno (3/3)').setVisible(true);
            return;
        }

        //resto los años del tablero
        this.compraHecha = true;
        variablesSingleton.modificarVida(-objeto.precio);

        //meto las particulaas al comprar, le paso tmb el id para que la paleta cambie en función del objeto (lo malo es q hay que ponerlas a mano)
        this.crearParticulasCompra(objeto.imagen.x, objeto.imagen.y, objeto.id);

        //reproduzco el sonido de compra
        this.sound.play('sonido-compra', { volume: variablesSingleton.VolumenEfectos });

        //oculto la leyenda y detengo el movimiento de ambos objetos
        this.leyenda.ocultar();
        this.izquierda.movimiento.stop();
        this.derecha.movimiento.stop();

        this.izquierda.imagen.clearTint();
        this.derecha.imagen.clearTint();

        //compruebo qué objeto he comprado
        let descartado;

        if (objeto == this.izquierda)
        {
            descartado = this.derecha;
        }
        else
        {
            descartado = this.izquierda;
        }

        //mantengo la referencia al dado comprado si es un dado
        if (objeto.tipo == 'dado')
        {
            if (objeto.id == 'dado-blanco')
            {
                tablero.dadoComprado = 'izquierda';
            }
            else if (objeto.id == 'dado-rojo')
            {
                tablero.dadoComprado = 'derecha';
            }
        }

        this.mensaje.setVisible(false);

        //desactivo los objetos después de comprar
        this.izquierda.imagen.disableInteractive();
        this.derecha.imagen.disableInteractive();

        //marco el objeto comprado y bloqueo el otro
        objeto.etiqueta.setText('Comprado').setColor('#ffffff');
        descartado.etiqueta.setText('Bloqueado').setColor('#ffffff');

        this.ponerEnGris(descartado.imagen);
    }


    
    crearParticulasCompra(x, y, idObjeto)
    {
        //selecciono los colores según el objeto
        let colores = [0xffd700, 0xffaa00, 0xffffff];

        if (idObjeto === 'dado-blanco')
        {
            colores = [0xffffff, 0x87cefa, 0x00bfff];
        }
        else if (idObjeto === 'dado-maldito')
        {
            colores = [0xff0000, 0x990000, 0xff6600];
        }
        else if (idObjeto === 'moneda-fortuna')
        {
            colores = [0xffd700, 0xffaa00, 0xffff66];
        }

        //creo la textura si todavía no existe
        if (!this.textures.exists('particula-compra'))
        {
            const grafico = this.make.graphics({ x: 0, y: 0 });
            grafico.fillStyle(0xffffff, 1);
            grafico.fillCircle(4, 4, 4);
            grafico.generateTexture('particula-compra', 8, 8);
            grafico.destroy();
        }

        //creo las partículas con los colores elegidos
        const particulas = this.add.particles(x, y, 'particula-compra', {
            speed: { min: 80, max: 230 },
            angle: { min: 0, max: 360 },
            scale: { start: 1.5, end: 0 },
            alpha: { start: 1, end: 0 },
            lifespan: 650,
            quantity: 25,
            frequency: -1,
            tint: colores
        });

        particulas.setDepth(100);
        particulas.explode(25);

        //elimino el efecto cuando termina
        this.time.delayedCall(800, () => {
            particulas.destroy();
        });
    }





    ponerEnGris(imagen)
    {
        const claveGris = `${imagen.texture.key}-gris`;

        //creo la versión gris solo si todavía no está cargada
        if (!this.textures.exists(claveGris))
        {
            const original = imagen.texture.getSourceImage();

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

        //hago desaparecer el objeto y cuando termina lo saco en gris
        this.tweens.add({
            targets: imagen,
            alpha: 0,
            duration: 120,
            onComplete: () => {
                imagen.setTexture(claveGris);

                this.tweens.add({
                    targets: imagen,
                    alpha: 0.65,
                    duration: 150
                });
            }
        });
    }

    //elijo dos objetos aleatorios sin repetir
    elegirObjetos()
    {
        //copio el array para no modificar el original
        const disponibles = [...OBJETOS_TIENDA];

        Phaser.Utils.Array.Shuffle(disponibles);

        return disponibles.slice(0, 2);
    }
}