export default class PantallaCarga extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'pantalla-carga' });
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

    init(datos = {})
    {
        this.destino = (datos && datos.destino) ? datos.destino : 'tablero-principal';
    }

    preload()
    {
        const Carga = Phaser.Math.Between(1, 2);

        this.load.on('start', () => {
            this.fondo = this.add.image(0, 0, `pCarga${Carga}`);
            this.fondo.setOrigin(0);
            this.fondo.setDisplaySize(960, 540);
            this.fondo.setDepth(-1);
        });

       //Título
        let textoCargando = this.add.text(30, 450, 'CARGANDO...', {
            fontSize: '30px',
            fontFamily: 'Isometra',
            color: '#ffffff'
        });

        //Ancho máximo de la barra
        let anchoMaximoBarra = 250;

        //Marco de la barra
        let marco = this.add.rectangle(36, 486, 258, 28, 0x000000);
        marco.setOrigin(0);

        //Barra de progreso
        let barra = this.add.rectangle(40, 490, 0, 20, 0xff0000);
        barra.setOrigin(0);

        //Texto con el porcentaje (a la derecha de la barra)
        let textoPorcentaje = this.add.text(300, 500, '0%', {
            fontSize: '18px',
            fontFamily: 'Isometra',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3
        });
        textoPorcentaje.setOrigin(0, 0.5);

        //Cada vez que un asset termina, Phaser emite 'progress' con un valor de 0 a 1 (buscado por internet)
        this.load.on('progress', (valor) => {
            barra.width = anchoMaximoBarra * valor;
            textoPorcentaje.setText(Math.round(valor * 100) + '%');
        });

        //CARGAR TODOS LOS ASSETS DEL JUEGO

        //Fuente
        this.loadFont('Isometra', 'assets/fonts/Isometra-Regular.ttf');

        //Menú principal
        this.load.image('Fondo', 'assets/backgrounds/FondoMenu.jpg');
        this.load.video('logo-vivo3D', 'assets/menu/logo3D.webm');
        this.load.image('tablero-infierno', 'assets/backgrounds/TableroPlaceholderInfierno.jpeg');
        this.load.image('tablero-normal', 'assets/backgrounds/TableroPlaceholderNormal.jpg');
        this.load.image('personaje-principal', 'assets/characters/PlaceholderPersonajePrincipal.png');

        //Tablero principal
        this.load.image('personaje-lateral', 'assets/characters/PersonajeLateral.png');
        this.load.image('dado1', 'assets/dice/1.png');
        this.load.image('dado2', 'assets/dice/2.png');
        this.load.image('dado3', 'assets/dice/3.png');
        this.load.image('dado4', 'assets/dice/4.png');
        this.load.image('dado5', 'assets/dice/5.png');
        this.load.image('dado6', 'assets/dice/6.png');
        this.load.image('moneda-destino', 'assets/coin/goldcoin-1.png');
        this.load.image('casilla-vacia', 'assets/tablero/CasillaNormal.png');
        this.load.image('casilla-calavera', 'assets/tablero/CasillaPerderVida.png'); 
        this.load.image('casilla-minijuego', 'assets/tablero/CasillaMinijuego.png');
        this.load.image('casilla-pareja', 'assets/tablero/CasillaTeletransporte.png');
        this.load.image('casilla-intercambio', 'assets/tablero/CasillaIntercambio.png');
        this.load.image('casilla-retroceso', 'assets/tablero/CasillaMuerte.png');  
        this.load.image('unionCasillas', 'assets/tablero/UnionCasillas.png');       
        this.load.image('casilla-eleccion', 'assets/tablero/CasillaEleccion.png');
        this.load.image('casilla-victoria', 'assets/tablero/CasillaVictoria.png');

        //Monedas (tienda y tablero)
        for (let i = 1; i <= 6; i++)
        {
            this.load.image('goldcoin-' + i, 'assets/coin/goldcoin-' + i + '.png');
        }
        this.load.image('goldcoin-heads', 'assets/coin/goldcoin-heads.png');
        this.load.image('goldcoin-tails', 'assets/coin/goldcoin-tails.png');

        //Assets comunes
        this.load.image('dum', 'assets/characters/DoctorMuerte.png');
        this.load.image('enemigo', 'assets/characters/DoctorMuerte.png');
        this.load.image('enemigoEscudo', 'assets/characters/Swat.png');
        this.load.image('enemigoZigzag', 'assets/characters/Frozono.png');
        this.load.image('civil', 'assets/characters/mamaCoco.png');
        this.load.image('muerte', 'assets/characters/Muerte.png');
        this.load.image('CorazonTemp', 'assets/CorazonTemp.png');
        this.load.image('corazonUI', 'assets/CorazonTemp.png');

        //Shooter
        this.load.image('fabrica', 'assets/minigames/Shooter/FondoShooter.png');
        this.load.image('pistola', 'assets/minigames/Shooter/pistola.png');
        this.load.image('mira', 'assets/minigames/Shooter/mira.png');
        this.load.image('Mira', 'assets/minigames/Shooter/mira.png');
        this.load.spritesheet('pistolaAnimada', 'assets/minigames/Shooter/first_person_gun.png', { frameWidth: 400, frameHeight: 400 });
        this.load.image('viñetaDaño', 'assets/minigames/Shooter/Viñeta.png');

        //Profesor
        this.load.image('contento', 'assets/minigames/Profesor/ProfeContento.png');
        this.load.image('enfadado', 'assets/minigames/Profesor/ProfeEnfadado.png');
        this.load.image('serio', 'assets/minigames/Profesor/ProfeSerio.png');
        this.load.image('corazonUI', 'assets/CorazonTemp.png');
        this.load.json('ListaDePreguntas', 'archivos/ListaDePreguntas.json');
        this.load.json('ListaPreguntasInfierno', 'archivos/ListaPreguntasInfierno.json');
        this.load.image('fondoprofe', 'assets/minigames/Profesor/FondoProfe.png');

        //Bomba (pistasBomba lo dejo fuera por el ?v=Date.now())
        this.load.image('Nuke', 'assets/minigames/Bomba/Nuke.png');
        this.load.image('mesa', 'assets/minigames/Bomba/Mesa_Herramientas.png');
        this.load.image('cables', 'assets/minigames/Bomba/spritesheet (7).png');
        this.load.image('pista', 'assets/minigames/Bomba/PistasBomba.png');
        this.load.image('tijeras', 'assets/minigames/Bomba/sprite_sheetTijera.png');
        this.load.image('manga1', 'assets/minigames/Bomba/Pagina1Comienzo.jpg');
        this.load.image('manga2', 'assets/minigames/Bomba/Pagina2Explosion.jpg');
        this.load.image('pistaSi', 'assets/minigames/Bomba/PistaSi.png');
        this.load.image('pistaNo', 'assets/minigames/Bomba/PistaNo.png');
        this.load.json('pistasBomba', 'assets/minigames/Bomba/pistas.json?v=' + Date.now());

        //Kendama
        this.load.image('kendama', 'assets/minigames/Kendama/KendamaDani.png');
        this.load.image('calle', 'assets/minigames/Kendama/Fondo_Japones.png');
        this.load.image('fondoInfierno', 'assets/minigames/Kendama/infernus.jpg');
        this.load.image('panelVictoria', 'assets/minigames/Kendama/panelVictoria.png');
        this.load.image('bolaKendama', 'assets/minigames/Kendama/bola.png');

        //Limpieza
        this.load.image('esponja', 'assets/minigames/Limpieza/esponja.png');
        this.load.image('pared', 'assets/minigames/Limpieza/Pared.png');
        //Los 15 graffitis se cargan todos aquí, uno por uno
        for (let i = 1; i <= 15; i++)
        {
            this.load.image('graffiti-' + i, 'assets/minigames/Limpieza/Graffitis/' + i + '.png');
        }

        //Pesca
        this.load.image('pez', 'assets/minigames/Pesca/koi_imbecil.png');
        this.load.image('salpicar', 'assets/minigames/Pesca/Salpicadura.png');
        this.load.image('barco', 'assets/minigames/Pesca/barco.png');
        this.load.image('cania', 'assets/minigames/Pesca/individual.png');
        this.load.image('pezpescao', 'assets/minigames/Pesca/koi_anzuelo.png');
        this.load.image('medidorvacio', 'assets/minigames/Pesca/Medidor_vacio.png');
        this.load.image('medidor1', 'assets/minigames/Pesca/Medidor1.png');
        this.load.image('medidor2', 'assets/minigames/Pesca/Medidor2.png');
        this.load.image('medidor3', 'assets/minigames/Pesca/Medidor3.png');
        this.load.image('fallo', 'assets/minigames/Pesca/Miss.png');
        this.load.image('vida', 'assets/CorazonTemp.png');
        this.load.image('Mira', 'assets/minigames/Shooter/mira.png');
        this.load.image('viñetaDaño', 'assets/minigames/Shooter/Viñeta.png');
        this.load.spritesheet('AnimacionCaña', 'assets/minigames/Pesca/AnimacionCaña.png', {frameWidth: 400, frameHeight: 400});

        //Tienda
        this.load.image('tienda-fondo', 'assets/shop/fondotienda.png');
        this.load.image('tienda-personaje', 'assets/shop/personajeTienda.png');
        this.load.image('tienda-izquierda', 'assets/shop/dadoIzq.png');
        this.load.image('tienda-derecha', 'assets/shop/DadoDer.png');

        //Apuestas
        this.load.image('Pistola', 'assets/apuestas/Glock.png');
        this.load.image('Ruleta', 'assets/apuestas/Ruleta.png');
        this.load.spritesheet('fondo', 'assets/backgrounds/FondoMuerte.png', { frameWidth: 256, frameHeight: 256 });

        //Ruleta
        this.load.image('ruleta', 'assets/apuestas/Ruleta.png');
        this.load.image('puntero', 'assets/apuestas/Puntero.png');
        this.load.image('marco', 'assets/apuestas/Marco.png');
        this.load.spritesheet('fondorule', 'assets/backgrounds/FondoRule.png', {frameWidth: 256, frameHeight: 256});
        this.load.json('colores', 'archivos/ColoresRule.json');
        this.load.image('flechaup', 'assets/apuestas/flechaarriba.png');
        this.load.image('flechadown', 'assets/apuestas/flechaabajo.png');
        this.load.image('negro', 'assets/apuestas/negro.png');
        this.load.image('rojo', 'assets/apuestas/rojo.png');
        this.load.image('verde', 'assets/apuestas/verde.png');
        this.load.audio('sonido-rule', 'assets/sounds/ruleta.mp3')

        //Créditos
        this.load.image('FondoPirata', 'assets/backgrounds/pirataEsqueleto.webp');
        this.load.image('MarcosTedin', 'assets/creditos/MarcosTedin.png');
        this.load.image('MarcosSolano', 'assets/creditos/MarcosSolano.png');
        this.load.image('Dani', 'assets/creditos/Dani.png');
        this.load.image('Victor', 'assets/creditos/Victor.jpg');

        //Opciones
        this.load.image('FondoOpciones', 'assets/backgrounds/FondoOpciones.png');

        //Manolo
        this.load.image('prao4k', 'assets/backgrounds/prao4k.png');

        //Reloj
        this.load.image('reloj', 'assets/minigames/Reloj.png');

        //Fondo Derrota y Victoria
        this.load.image('FondoVictoria', 'assets/backgrounds/FondoVictoria.png');
        this.load.image('FondoDerrota', 'assets/backgrounds/FondoDerrota.png');
    }

    create()
    {
        const destinoFinal = this.destino;

        this.time.delayedCall(300, () => {
            this.scene.start(destinoFinal);
        });
    }

}