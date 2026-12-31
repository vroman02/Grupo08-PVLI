import { variablesSingleton } from "./VariablesGlobales.js";
//PISTAS: ahora estan en un JSON externo (assets/minigames/Bomba/pistas.json): modo -> tipo ('si'/'no') -> cable -> lista

//TIEMPO para desactivar la bomba, en SEGUNDOS (empieza a contar cuando baja la pista)
const TIEMPO_TOTAL = 30;
const TIEMPO_INFIERNO = 15;           //en modo infierno el tiempo se reduce

//TIEMPO que se ve la pista, en SEGUNDOS, antes de que el papel baje solo (hay que recordarla)
const TIEMPO_PISTA = 3;
const TIEMPO_PISTA_INFIERNO = 2;

export default class Bomba_minijuego extends Phaser.Scene 
{
// Nombre de la escena para el SceneManager
    constructor() 
    {
        super({ key: 'bomba-minigame' });
    }

    create(){

        //Tamaño real del canvas (800x600 en horizontal) -> todo se calcula relative a esto
        const W = this.scale.width;
        const H = this.scale.height;

        const fondo = this.add.image(W / 2, H / 2, 'mesa');
        fondo.setDisplaySize(W, H);
        fondo.setDepth(0);
        
        //Imagen de la bomba (PNG de 6173x2622, la bomba entera) -> se amplia y se centra en el COMPARTIMENTO de los cables
        //BOMBA_W/H = tamaño en pantalla (mantiene la proporcion 6173:2622). Mas grande = mas zoom
        const BOMBA_W = 1980;
        const BOMBA_H = 841;

        //FOCO = punto de la imagen de la bomba (en pixeles del PNG) que queda en el CENTRO de la pantalla (centro del compartimento)
        const FOCO = { x: 2623, y: 1262 };

        //Con pixelArt:true la imagen sale pixelada al reducirla tanto; se usa filtro suave (igual que el manga y los iconos)
        this.textures.get('Nuke').setFilter(Phaser.Textures.FilterMode.LINEAR);
        this.textures.get('cables').setFilter(Phaser.Textures.FilterMode.LINEAR);
        this.textures.get('pista').setFilter(Phaser.Textures.FilterMode.LINEAR);

        const bomba = this.add.image(0, 0, 'Nuke');
        bomba.setDisplaySize(BOMBA_W, BOMBA_H);
        bomba.setPosition(W / 2 - FOCO.x * bomba.scaleX + BOMBA_W / 2, H / 2 - FOCO.y * bomba.scaleY + BOMBA_H / 2);
        bomba.setDepth(1);

        //CABLES. Buscado en google el como hacer el array para los cables
        //x1/x2/y/w/h = recorte REAL del sprite sheet (NO tocar: si se cambian, el frame sale transparente)
        //nx/ny = esquina INFERIOR-IZQUIERDA del cable sobre la imagen de la bomba (en pixeles del PNG de 6173x2622), medida del PNG de referencia
        //        (ahi los cables ya estan separados). Cambiando nx/ny se mueve/separa cada cable
        //El sprite sheet (3428x925) tiene los cables a la MISMA escala que la bomba. Columna izquierda = entero (x1), columna derecha = cortado (x2 = x1 + 875)
        const ESCALA = bomba.scaleX;         //los cables van a la misma escala que la bomba
        const cablesData = [
            { color: 'rojo',     x1: 80, x2: 955,  y: 339, w: 680, h: 70, nx: 2284, ny: 1189 },
            { color: 'amarillo', x1: 66, x2: 941,  y: 758, w: 708, h: 92, nx: 2270, ny: 1630 },
            { color: 'verde',    x1: 67, x2: 942,  y: 112, w: 707, h: 62, nx: 2271, ny: 954  },
            { color: 'azul',     x1: 78, x2: 953,  y: 533, w: 682, h: 88, nx: 2282, ny: 1401 }
        ];

        //Esquina superior-izquierda de la imagen de la bomba en pantalla
        const bombaX0 = bomba.x - BOMBA_W / 2;
        const bombaY0 = bomba.y - BOMBA_H / 2;

        const texCables = this.textures.get('cables');

        //Cables que ya se han cortado y brillos (halos) de cada cable
        this.cortados = [];
        this.halos = {};
 
        for (let i = 0; i < cablesData.length; i++) {
            const c = cablesData[i];
 
            //Registramos los frames (estado 1 y estado 2) del cable
            texCables.add(c.color + '_1', 0, c.x1, c.y, c.w, c.h);
            texCables.add(c.color + '_2', 0, c.x2, c.y, c.w, c.h);
 
            const cable = this.add.image(bombaX0 + c.nx * ESCALA, bombaY0 + c.ny * ESCALA, 'cables', c.color + '_1');
            cable.setOrigin(0, 1);           //ancla en el vertice inf-izq de la L -> permite anidarlas
            cable.setScale(ESCALA);
            cable.setDepth(2);               //por DELANTE de la bomba
            cable.setData('color', c.color);
            cable.setData('cortado', false);
 
            //pixelPerfect: solo reacciona al click sobre el cable y no sobre el hueco transparente
            cable.setInteractive({ pixelPerfect: true, alphaTolerance: 1 });

            //BRILLO: 4 copias del cable en blanco, algo desplazadas y detras del cable (se ven como un halo).
            //Estan ocultas hasta que los alicates pasan por encima
            const halos = [];
            const desplazamientos = [[-3, 0], [3, 0], [0, -3], [0, 3]];

            for (let j = 0; j < desplazamientos.length; j++) {
                const halo = this.add.image(cable.x + desplazamientos[j][0], cable.y + desplazamientos[j][1], 'cables', c.color + '_1');
                halo.setOrigin(0, 1);
                halo.setScale(ESCALA);
                if (typeof halo.setTintFill === 'function') {
                    halo.setTintFill(0xffffff);
                }
                halo.setAlpha(0.7);
                halo.setBlendMode(Phaser.BlendModes.ADD);
                halo.setDepth(1.5);
                halo.setVisible(false);
                halos.push(halo);
            }

            this.halos[c.color] = halos;

            //Al pasar los alicates por encima se ilumina el cable que se esta seleccionando (solo jugando y si no esta cortado)
            cable.on('pointerover', () => {
                if (this.juegoActivo && cable.getData('cortado') === false) {
                    this.ponerBrillo(c.color, true);
                }
            });

            cable.on('pointerout', () => {
                this.ponerBrillo(c.color, false);
            });

            //Si click izquierdo cambia de estado a cortado
            cable.on('pointerdown', (pointer) => {
                if (!pointer.leftButtonDown()) return;
                if (!this.juegoActivo) return;      //mientras se ve la pista no se puede cortar
                if (cable.getData('cortado')) return;

                cable.setFrame(c.color + '_2');
                cable.setData('cortado', true);
                cable.disableInteractive();
                this.ponerBrillo(c.color, false);

                this.cortados.push(c.color);

                if (this.cablesACortar.includes(c.color) === false) {
                    //se ha cortado un cable que no tocaba: la bomba explota y sale el comic
                    variablesSingleton.modificarVida(-20);
                    this.perder();
                } else if (this.cablesACortar.every(nombre => this.cortados.includes(nombre))) {
                    //ya estan cortados todos los que habia que cortar
                    variablesSingleton.modificarVida(10);
                    this.ganar();
                }
            });
        }

        //Hasta que baje la pista no se puede empezar a jugar
        this.juegoActivo = false;
        this.perdido = false;

        //TIMER en la pantalla verde de la bomba (PANTALLA = medida sobre el PNG de la bomba de 6173x2622: x 2395-2836, y 568-779)
        this.tiempoRestante = TIEMPO_TOTAL;
        if (variablesSingleton.ModoInfierno) {
            this.tiempoRestante = TIEMPO_INFIERNO;
        }
        const PANTALLA = { x: 2395, y: 568, w: 442, h: 212 };
        const timerX = bombaX0 + (PANTALLA.x + PANTALLA.w / 2) * ESCALA;
        const timerY = bombaY0 + (PANTALLA.y + PANTALLA.h / 2) * ESCALA;
        this.timerY = timerY;

        this.textoTimer = this.add.text(timerX, timerY, this.formatoTiempo(this.tiempoRestante), {
            fontFamily: 'Isometra',
            fontSize: '34px',
            color: '#ff0000'
        });
        this.textoTimer.setOrigin(0.5);
        this.textoTimer.setDepth(2);

        //Se reduce la letra hasta que quepa dentro de la pantalla
        let tamTimer = 34;
        while ((this.textoTimer.width > PANTALLA.w * ESCALA * 0.85 || this.textoTimer.height > PANTALLA.h * ESCALA * 0.85) && tamTimer > 10) {
            tamTimer--;
            this.textoTimer.setFontSize(tamTimer);
        }

        //Se escoge al azar un cable, el tipo de pista y una de sus pistas del JSON
        const colores = cablesData.map(cd => cd.color);
        this.cablePista = Phaser.Utils.Array.GetRandom(colores);

        if (Phaser.Math.Between(0, 1) === 0) {
            //pista de "SI cortar": hay que cortar solo ese cable
            this.tipoPista = 'si';
            this.cablesACortar = [this.cablePista];
        } else {
            //pista de "NO cortar": hay que cortar todos menos ese
            this.tipoPista = 'no';
            this.cablesACortar = colores.filter(nombre => nombre !== this.cablePista);
        }

        const textoPista = this.sacarPista(this.cablePista);

        //Pista: al empezar se ve sobre la bomba (los brazos salen por abajo); pasados unos segundos baja en linea recta (sin aceleracion)
        //El PNG del papel tiene el MISMO lienzo que el de la bomba (6173x2622): va en la misma posicion y a la misma escala, asi encaja como en el boceto
        const ESCALA_PAPEL = ESCALA;
        const papel = this.add.image(bombaX0 + BOMBA_W / 2, bombaY0 + BOMBA_H, 'pista');
        papel.setOrigin(0.5, 1);
        papel.setScale(ESCALA_PAPEL);

        //SetDepth es para poner cosas por encima
        //El texto de la pista va sobre el papel, DENTRO del hueco libre (sin tapar las manos).
        //HUECO = rectangulo libre medido en pixeles de la imagen del papel (6173x2622): x/y = esquina sup-izq (entre los dos pulgares)
        const HUECO = { x: 2150, y: 780, w: 1250, h: 1000 };
        const hx = papel.x - papel.displayWidth / 2 + (HUECO.x + HUECO.w / 2) * ESCALA_PAPEL;
        const arribaPapel = papel.y - papel.displayHeight;

        //ICONO arriba del hueco: tijeras con tick (SI cortar) o con X (NO cortar). Filtro suave para que no salga pixelado
        const ALTO_ICONO = 190;           //en pixeles del PNG del papel (190 * ESCALA = unos 60 px en pantalla)
        this.textures.get('pistaSi').setFilter(Phaser.Textures.FilterMode.LINEAR);
        this.textures.get('pistaNo').setFilter(Phaser.Textures.FilterMode.LINEAR);

        let claveIcono = 'pistaSi';
        if (this.tipoPista === 'no') {
            claveIcono = 'pistaNo';
        }

        const icono = this.add.image(hx, arribaPapel + (HUECO.y + ALTO_ICONO / 2) * ESCALA_PAPEL, claveIcono);
        icono.setScale((ALTO_ICONO * ESCALA_PAPEL) / icono.height);

        //El texto va debajo del icono, dentro del resto del hueco
        const ZONA_TEXTO = { y: HUECO.y + ALTO_ICONO + 20, h: HUECO.h - ALTO_ICONO - 20 };
        const hy = arribaPapel + (ZONA_TEXTO.y + ZONA_TEXTO.h / 2) * ESCALA_PAPEL;

        const texto = this.add.text(hx, hy, textoPista, {
            fontFamily: 'Isometra',
            fontSize: '24px',
            color: '#2b1d0e',
            align: 'center',
            wordWrap: { width: HUECO.w * ESCALA_PAPEL }
        });
        texto.setOrigin(0.5);

        //Si la pista es larga y no cabe en el hueco se reduce la letra hasta que quepa
        let tamTexto = 24;
        while (texto.height > ZONA_TEXTO.h * ESCALA_PAPEL && tamTexto > 12) {
            tamTexto--;
            texto.setFontSize(tamTexto);
        }

        //Papel, icono y texto van juntos en un contenedor para que bajen a la vez
        const grupoPista = this.add.container(0, 0, [papel, icono, texto]);
        grupoPista.setDepth(5);

        //Tijeras: frame 1 (abiertas) y frame 2 (cerradas), recortes del sprite sheet
        //hx/hy = punto de las mandibulas (fraccion 0-1 del frame) que queda justo en la punta del raton
        const texTijeras = this.textures.get('tijeras');
        texTijeras.add('tijeras_1', 0, 8,   4,  165, 144);
        texTijeras.add('tijeras_2', 0, 185, 27, 179, 100);
        const hotspot = {
            tijeras_1: { hx: 14 / 165, hy: 71 / 144 },
            tijeras_2: { hx: 5 / 179,  hy: 43 / 100 }
        };

        const tijeras = this.add.image(0, 0, 'tijeras', 'tijeras_1');
        this.tijeras = tijeras;
        const ESCALA_TIJERAS = 0.6;
        tijeras.setScale(ESCALA_TIJERAS);

        //Tijeras encima de todo
        tijeras.setDepth(10);
        tijeras.setVisible(false);

        //Cambia de frame
        const ponerFrameTijeras = (frame) => {
            tijeras.setFrame(frame);
            tijeras.setOrigin(hotspot[frame].hx, hotspot[frame].hy);
        };
        ponerFrameTijeras('tijeras_1');

        //El papel de la pista baja SOLO pasados unos segundos y desaparece; despues se activa el juego y las tijeras
        let tiempoPista = TIEMPO_PISTA;
        if (variablesSingleton.ModoInfierno) {
            tiempoPista = TIEMPO_PISTA_INFIERNO;
        }
        
        this.time.delayedCall(tiempoPista * 1000, () => {
        this.tweens.add({
            targets: grupoPista,
            //Bajada
            y: papel.displayHeight,
            duration: 500,
            ease: 'Linear',
            onComplete: () => {
                grupoPista.destroy();
                this.juegoActivo = true;
                this.input.setDefaultCursor('none');     //se oculta la flechita
                tijeras.setVisible(true);
            }
        });

    });



        //Click izquierdo frame 2 durante un momento y vuelve al frame 1
        this.input.on('pointerdown', (pointer) => {
            if (!this.juegoActivo || !pointer.leftButtonDown()) return;
            ponerFrameTijeras('tijeras_2');
            this.time.delayedCall(150, () => ponerFrameTijeras('tijeras_1'));
        });

        //Al salir de la escena se devuelve la flechita normal
        this.events.once('shutdown', () => {
            this.input.setDefaultCursor('default');
        });

        //Boton volver
        this.boton = this.add.text(825, 480, 'VOLVER', {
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

        this.boton.setDepth(500);



        variablesSingleton.crearIndicadorVida(this, '#ffffff');
    }

    update(time, delta)
    {
        //Las tijeras siguen al raton
        if (this.tijeras && this.tijeras.visible) {
            const p = this.input.activePointer;
            this.tijeras.setPosition(p.x, p.y);
        }

        //Cuenta atras: solo corre mientras se juega (no durante la pista ni despues de ganar/perder)
        if (this.juegoActivo) {
            this.tiempoRestante -= delta / 1000;

            const t = this.formatoTiempo(this.tiempoRestante);
            if (this.textoTimer.text !== t) {
                this.textoTimer.setText(t);
                this.animarTimer();
            }

            //Se acaba el tiempo -> explota
            if (this.tiempoRestante <= 0) {
                this.perder();
            }
        }
    }

    //Segundos -> "MM:SS"
    formatoTiempo(segundos)
    {
        const total = Math.max(0, Math.ceil(segundos));
        const min = Math.floor(total / 60);
        const seg = total % 60;
        return String(min).padStart(2, '0') + ':' + String(seg).padStart(2, '0');
    }

    //TWEEN DEL CONTADOR: cada segundo el numero cae desde arriba hasta su sitio, para que se note que baja
    animarTimer()
    {
        this.tweens.killTweensOf(this.textoTimer);

        this.textoTimer.y = this.timerY - 6;
        this.textoTimer.setAlpha(0.3);

        this.tweens.add({
            targets: this.textoTimer,
            y: this.timerY,
            alpha: 1,
            duration: 250,
            ease: 'Quad.easeIn'
        });
    }

    //ENCIENDE O APAGA EL BRILLO DE UN CABLE
    ponerBrillo(color, visible)
    {
        this.halos[color].forEach(halo => halo.setVisible(visible));
    }

    //DEVUELVE UNA PISTA AL AZAR DEL JSON SEGUN EL MODO Y EL CABLE (si algo falla avisa en el papel y la consola en vez de romper el juego)
    sacarPista(color)
    {
        const todas = this.cache.json.get('pistasBomba');

        //Si el JSON no se ha cargado (ruta mal, o la cache del navegador)
        if (todas === undefined) {
            console.warn('No se ha cargado pistas.json (revisa la ruta en assets/minigames/Bomba/)');
            return 'No se ha cargado pistas.json';
        }

        let modo = 'normal';
        if (variablesSingleton.ModoInfierno) {
            modo = 'infierno';
        }

        //Si el JSON no tiene la estructura modo -> cable -> lista (por ejemplo es una version antigua)
        const lista = todas[modo] ? todas[modo][color] : undefined;
        if (Array.isArray(lista) === false || lista.length === 0) {
            console.warn('pistas.json no tiene pistas para ' + modo + ' / ' + color + ' (puede ser una version antigua o estar en cache)');
            return 'Falta la pista de ' + color + ' en pistas.json';
        }

        return Phaser.Utils.Array.GetRandom(lista);
    }

    //VICTORIA: de momento solo se para el juego y se vuelve al selector (PLACEHOLDER, cambiar por lo que corresponda)
    ganar()
    {
        this.juegoActivo = false;
        this.input.setDefaultCursor('default');
        this.tijeras.setVisible(false);

        this.time.delayedCall(800, () => {
            if (variablesSingleton.MinijuegosDebug) this.boton.setVisible(true);
            else
            {
                variablesSingleton.volverAlTablero(this);
            }
        });
    }

    //DERROTA: se ven las dos paginas de manga una detras de otra
    perder()
    {
        if (this.perdido) return;
        this.perdido = true;
        this.juegoActivo = false;

        //Se devuelve la flechita y se esconden las tijeras
        this.input.setDefaultCursor('default');
        this.tijeras.setVisible(false);

        const W = this.scale.width;
        const H = this.scale.height;

        //Fondo negro que tapa toda la escena y bloquea los clics de debajo
        const negro = this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
        negro.setDepth(20);
        negro.setInteractive();

        const aviso = this.add.text(W - 20, H - 15, 'CLICK PARA CONTINUAR', {
            fontFamily: 'Isometra',
            fontSize: '20px',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
        });
        aviso.setOrigin(1, 1);
        aviso.setDepth(23);
        aviso.setVisible(false);

        //Velocidad del scroll automatico de cada pagina: milisegundos por pixel (MAS ALTO = MAS LENTO)
        //[pagina 1, pagina 2]
        const MS_POR_PIXEL = [14, 26];

        const paginas = ['manga1', 'manga2'];
        let actual = 0;
        let paginaImg = null;
        let recorrido = 0;       //pixeles que hay que recorrer para llegar al final de la pagina
        let yFinal = 0;          //posicion y a la que termina la pagina
        let leida = false;       //true cuando la pagina ya ha llegado abajo del todo
        let avisoFalta = null;   //mensaje si una pagina no se ha podido cargar

        //Las paginas son verticales (mas altas que la pantalla): se ajustan al ANCHO y bajan solas
        const mostrarPagina = (i) => {
            if (paginaImg) paginaImg.destroy();
            if (avisoFalta) avisoFalta.destroy();
            avisoFalta = null;
            leida = false;
            aviso.setVisible(false);

            //Si la imagen de la pagina no se ha cargado (nombre o ruta mal en el preload) se avisa en vez de verse todo en negro
            if (this.textures.exists(paginas[i]) === false) {
                console.warn('No se ha cargado la imagen ' + paginas[i] + ' (revisa su ruta en el preload)');

                avisoFalta = this.add.text(W / 2, H / 2, 'No se ha cargado la imagen del comic (' + paginas[i] + ')\nRevisa su nombre y ruta en el preload', {
                    fontFamily: 'Isometra',
                    fontSize: '24px',
                    color: '#ffffff',
                    align: 'center'
                });
                avisoFalta.setOrigin(0.5);
                avisoFalta.setDepth(22);
            }

            //Con pixelArt:true las imagenes se ven pixeladas; para el manga se usa filtro suave
            this.textures.get(paginas[i]).setFilter(Phaser.Textures.FilterMode.LINEAR);

            paginaImg = this.add.image(W / 2, 0, paginas[i]);
            paginaImg.setOrigin(0.5, 0);
            paginaImg.setDepth(21);
            paginaImg.setScale(W / paginaImg.width);

            recorrido = paginaImg.displayHeight - H;

            //Pagina 1: empieza arriba y baja. Pagina 2 (explosion): empieza abajo, en el suelo, y SUBE hasta la nube
            const subir = (i === 1);
            paginaImg.y = subir ? -recorrido : 0;
            yFinal = subir ? 0 : -recorrido;

            this.tweens.add({
                targets: paginaImg,
                y: yFinal,
                duration: recorrido * MS_POR_PIXEL[i],
                delay: 800,
                ease: 'Sine.easeInOut',
                onComplete: () => {
                    leida = true;
                    aviso.setVisible(true);
                }
            });
        };

        //Click o ENTER: si la pagina aun esta bajando salta al final; si ya esta abajo pasa a la siguiente
        const avanzar = () => {
            if (!leida) {
                this.tweens.killTweensOf(paginaImg);
                paginaImg.y = yFinal;
                leida = true;
                aviso.setVisible(true);
                return;
            }

            actual++;
            if (actual < paginas.length) 
            {
                mostrarPagina(actual);
            } 
            else
            {
                if (variablesSingleton.MinijuegosDebug) this.boton.setVisible(true);
                else
                {
                    variablesSingleton.volverAlTablero(this);
                }
            }
        };

        negro.on('pointerdown', avanzar);

        //RUEDA DEL RATON: se puede mover la pagina a mano (al usarla se cancela el scroll automatico)
        this.input.on('wheel', (pointer, objetos, dx, dy) => {
            if (!paginaImg) return;

            this.tweens.killTweensOf(paginaImg);
            paginaImg.y = Phaser.Math.Clamp(paginaImg.y - dy, -recorrido, 0);

            //Si se llega al final de la pagina ya se puede pasar a la siguiente
            const alFinal = Math.abs(paginaImg.y - yFinal) < 2;
            if (alFinal) paginaImg.y = yFinal;
            leida = alFinal;
            aviso.setVisible(alFinal);
        });
        this.input.keyboard.on('keydown-ENTER', avanzar);

        mostrarPagina(0);

        //FLASHBANG al explotar: pantalla en blanco que tarda en desaparecer (mas larga en modo infierno) y temblor.
        //Va al final y comprobado para que, pase lo que pase con el efecto, el comic salga igual
        let duracionFlash = 700;
        if (variablesSingleton.ModoInfierno) {
            duracionFlash = 2200;
        }

        if (typeof this.cameras.main.flash === 'function') {
            this.cameras.main.flash(duracionFlash, 255, 255, 255);
        }
        if (typeof this.cameras.main.shake === 'function') {
            this.cameras.main.shake(400, 0.02);
        }
    }

    //FUNCION PARA LAS INSTRUCCIONES DEL JUEGO DE LA BOMBA
    mostrarInstrucciones(alEmpezar)
    {
        //ESCALA:  ANCHURA Y ALTURA
        const W = this.scale.width;
        const H = this.scale.height;

        //FONDO/PANEL DONDE ESTAN LAS INSTRUCCIONES
        const panel = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.85);

        //PONE LOS ICONOS DE LAS PISTAS
        // - TIJERAS CON TICK SE PUEDE CORTAR
        const iconoSi = this.add.image(W * 0.25, H * 0.4, 'pistaSi');
        iconoSi.setScale(70 / iconoSi.height);

        // - TIJERAS CON CRUZ NO SE PUEDE CORTAR
        const iconoNo = this.add.image(W * 0.25, H * 0.6, 'pistaNo');
        iconoNo.setScale(70 / iconoNo.height);

        //VARIABLES DEL ESTILO
        const estilo = { fontFamily: 'Isometra', fontSize: '24px', color: '#ffffff' };

        //TEXTO A ESCRIBIR EN EL PANEL
        const titulo = this.add.text(W / 2, H * 0.2, 'ADIVINA EL COLOR DE LA PISTA', estilo).setOrigin(0.5);
        const textoSi = this.add.text(W * 0.35, H * 0.4, 'Corta SOLO ese cable', estilo).setOrigin(0, 0.5);
        const textoNo = this.add.text(W * 0.35, H * 0.6, 'Corta TODOS menos ese', estilo).setOrigin(0, 0.5);
        const aviso = this.add.text(W / 2, H * 0.82, 'Haz clic para empezar', estilo).setOrigin(0.5);

        //CONTAINER CON TEXTO PANEL E ICONITOS
        const grupo = this.add.container(0, 0, [panel, iconoSi, iconoNo, titulo, textoSi, textoNo, aviso]);
        grupo.setDepth(600);

        //DESTRUIR
        this.input.once('pointerdown', () => {
            grupo.destroy();
            alEmpezar();
        });
    }
}