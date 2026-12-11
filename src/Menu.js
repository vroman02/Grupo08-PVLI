import {variablesSingleton} from "./VariablesGlobales.js";
export default class Menu extends Phaser.Scene 
{
    // Nombre de la escena para el SceneManager
    constructor() 
    {
        super({ key: 'menu-principal' });
    }

    preload()
    {

        //ahora mismo se precarga todo 2 veces pero lo dejo asi para debuggear luego lo quitamos

        //lo comento x si luego hiciese falta pero ahora se cargan en la intro todos los recursos del menú
        /* */
        //fuente
        this.loadFont('Isometra', 'assets/fonts/Isometra-Regular.ttf');

        //cosas del fondo para ell parallax
        this.load.image('Fondo', 'assets/menu/FondoJapones.png');
        this.load.image('luna-menu', 'assets/menu/Luna.png');
        this.load.image('nubes', 'assets/menu/Nubes.png');
        this.load.image('agua-menu', 'assets/menu/Agua.png');
        this.load.image('blanco-menu', 'assets/menu/Blanco.png');
        this.load.image('montana-menu', 'assets/menu/Montana.png');
        this.load.image('nubes2', 'assets/menu/Nubes2.png');
        this.load.image('nubes3', 'assets/menu/Nubes3.png');


        //esto es para cargar imágenes y recursos
        this.load.video('logo-vivo3D','assets/menu/logo3D.webm');

        //BACKGROUNDS (Tableros del Mario Party)
        this.load.image('tablero-infierno', 'assets/backgrounds/TableroPlaceholderInfierno.jpeg');
        this.load.image('tablero-normal', 'assets/backgrounds/TableroPlaceholderNormal.jpg');
        
        //Pantalla de carga
        this.load.image('pCarga1', 'assets/backgrounds/PantallaCarga.jpeg');
        this.load.image('pCarga2', 'assets/backgrounds/PantallaCargaAlt.jpeg');



        //botones
        this.load.image('btn-jugar', 'assets/menu/BotonJugar.png');
        this.load.image('btn-opciones', 'assets/menu/BotonOpciones.png');
        this.load.image('btn-creditos', 'assets/menu/BotonCreditos.png');
       

        
        //sonidos
        this.load.audio('musica-fondo', 'assets/sounds/balatro.mp3')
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

        //esto es para que desde opciones se aplique el volumen
        if (this.game.musicaFondo == null)
        {
            this.game.musicaFondo = this.sound.add('musica-fondo', {loop: true, volume: variablesSingleton.VolumenMusica});
        }

        //inicio el overlay una sola vez
        if (!this.scene.isActive('overlay-infierno'))
        {
            this.scene.launch('overlay-infierno');
        }

        //inicio la música cuando el navegador permita reproducir audio
        if (this.sound.locked)
        {
            this.sound.once('unlocked', () =>
            {
                if (!this.game.musicaFondo.isPlaying)
                {
                    this.game.musicaFondo.play();
                }
            });
        }
        else
        {
            if (!this.game.musicaFondo.isPlaying)
            {
                this.game.musicaFondo.play();
            }
        }

        console.log(Phaser.VERSION);

        


        const fondo = this.add.image(480, 270, 'Fondo');
        fondo.setDisplaySize(960, 540);

        
        const blanco = this.add.image(480, 270, 'blanco-menu');
        blanco.setDisplaySize(960, 540);
        //*/

    
        //nubeeees
        const tiposNubes = ['nubes2', 'nubes3'];

        for (let i = 0; i < 2; i++)
        {
            let nube = this.add.image(200 + i * 280, 200, tiposNubes[i]);

            nube.setDisplaySize(480, 270);
            nube.setAlpha(0.6);
            nube.setDepth(1);

            this.tweens.add({
                targets: nube,
                x: 1200,
                duration: 60000,
                repeat: -1,
                onRepeat: () =>
                {
                    nube.x = -480;
                }
            });
        }

        //nube constante
        const nubeExtra = this.add.image(-480, 200, 'nubes2');

        nubeExtra.setDisplaySize(480, 270);
        nubeExtra.setAlpha(0.6);
        nubeExtra.setDepth(1);

        this.tweens.add({
            targets: nubeExtra,
            x: 1200,
            duration: 60000,
            repeat: -1,
            onRepeat: () =>
            {
                nubeExtra.x = -480;
            }
        });

        const montana = this.add.image(480, 270, 'montana-menu');
        montana.setDisplaySize(960, 540);
        montana.setDepth(3);



        //luna con forma de ruleta
        const luna = this.add.image(810, 135, 'luna-menu');
        luna.setDisplaySize(242, 240);
        luna.setDepth(4);

        //rotación lenta de la luna
        this.tweens.add({
            targets: luna,
            angle: 360,
            duration: 60000,
            repeat: -1
        });



        //reflejos del agua
        const agua = this.add.image(480, 455, 'agua-menu');
        agua.setDisplaySize(960, 170);
        agua.setAlpha(0.45);

        //movimiento suave de los reflejos
        this.tweens.add({
            targets: agua,
            x: 490,
            scaleX: agua.scaleX * 1.02,
            alpha: 0.65,
            duration: 2500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        agua.setDepth(6);


        //estrellas que parpadean
        for (let i = 0; i < 40; i++)
        {
            let x = Phaser.Math.Between(10, 950);
            let y = Phaser.Math.Between(10, 230);

            let estrella = this.add.text(x, y, '+', {
                fontFamily: 'Arial',
                fontSize: Phaser.Math.Between(8, 14) + 'px',
                color: '#000000'
            });

            estrella.setOrigin(0.5);
            estrella.setAlpha(Phaser.Math.FloatBetween(0.2, 0.7));
            estrella.setDepth(40);

            this.tweens.add({
                targets: estrella,
                alpha: 0.1,
                duration: Phaser.Math.Between(800, 2500),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }




        //logo del juego
        const logo = this.add.video(40, 40, 'logo-vivo3D');
        logo.setDisplaySize(40,40);
        logo.setPosition(150, 115);
        logo.play(true);
        //logo.setOrigin(0, 0);


        //BOTONES////////////

        //funcion para crear los botones con imageeeeen
        const crearBoton = (x, y, imagen, ancho, alto, accion) =>
        {
            let boton = this.add.image(x, y, imagen);

            boton.setDisplaySize(ancho, alto);
            boton.setDepth(7);
            boton.setInteractive({ useHandCursor: true });

            const escalaX = boton.scaleX;
            const escalaY = boton.scaleY;

            //copia roja para superponer el tinte
            const tinte = this.add.image(x, y, imagen);

            tinte.setDisplaySize(ancho, alto);
            tinte.setDepth(8);
            tinte.setTint(0xff0000);
            tinte.setAlpha(0);

            //cuando el raton entra
            boton.on('pointerover', () =>
            {
                this.tweens.killTweensOf(boton);
                this.tweens.killTweensOf(tinte);

                this.tweens.add({
                    targets: [boton, tinte],
                    scaleX: escalaX * 1.08,
                    scaleY: escalaY * 1.08,
                    duration: 200,
                    ease: 'Sine.easeOut'
                });

                this.tweens.add({
                    targets: tinte,
                    alpha: 0.6,
                    duration: 200,
                    ease: 'Sine.easeOut'
                });
            });

            //cuando el raton sale
            boton.on('pointerout', () =>
            {
                this.tweens.killTweensOf(boton);
                this.tweens.killTweensOf(tinte);

                this.tweens.add({
                    targets: [boton, tinte],
                    scaleX: escalaX,
                    scaleY: escalaY,
                    duration: 200,
                    ease: 'Sine.easeOut'
                });

                this.tweens.add({
                    targets: tinte,
                    alpha: 0,
                    duration: 200,
                    ease: 'Sine.easeOut'
                });
            });

            //accion al pulsar
            boton.on('pointerdown', accion);

            return boton;
        };



        //boton jugar
        const boton = crearBoton(800, 380, 'btn-jugar', 400, 130, () =>
        {
            this.scene.start('pantalla-carga', { destino: 'tablero-principal' });
        });

        //boton opciones
        const botonOpciones = crearBoton(185, 500, 'btn-opciones', 400, 150, () =>
        {
            this.scene.start('escena-opciones');
        });

        //boton creditos
        const botonCredits = crearBoton(860, 470, 'btn-creditos', 250, 75, () =>
        {
            this.scene.start('escena-creditos');
        });


        //PANEL DE JUGAR (selector de escenas)////////////
        //Todo lo del panel va en este array para mostrarlo/ocultarlo de golpe
        const panelObjs = [];

        const mostrarPanel = (visible) => {
            panelObjs.forEach(o => o.setVisible(visible));
        };

        //Fondo del panel (tambien bloquea los clics a los botones de debajo)
        const fondoPanel = this.add.rectangle(480, 270, 960, 540, 0xfae06e);
        fondoPanel.setInteractive();
        panelObjs.push(fondoPanel);

        const tituloPanel = this.add.text(480, 60, 'ELIGE ESCENA', {
            fontFamily: 'Isometra',
            fontSize: '40px',
            color: '#000000'
        }).setOrigin(0.5);
        panelObjs.push(tituloPanel);

        const crearBotonPanel = (x, y, texto, accion) => {
            const b = this.add.text(x, y, texto, {
                fontFamily: 'Isometra',
                fontSize: '20px',
                color: '#000000',
                backgroundColor: '#ffffff',
                padding: { x: 30, y: 15 }
            });

            b.setOrigin(0.5);
            b.setInteractive({ useHandCursor: true });

            b.on('pointerover', () => {
                b.setStyle({ color: '#ffffff', backgroundColor: '#2274d7' });
            });

            b.on('pointerout', () => {
                b.setStyle({ color: '#000000', backgroundColor: '#ffffff' });
            });

            b.on('pointerdown', accion);
            panelObjs.push(b);
        };

        crearBotonPanel(480, 200, 'PRUEBA', () => {
            this.scene.start('escena-manolo');
        });

        crearBotonPanel(480, 300, 'TABLERO NORMAL', () => {
            this.scene.start('tablero-juego-normal');
        });

        crearBotonPanel(480, 400, 'TABLERO INFIERNO', () => {
            this.scene.start('tablero-infierno');
        });

        crearBotonPanel(850, 500, 'VOLVER', () => {
            mostrarPanel(false);
        });

        //El panel va por encima de todo y empieza oculto
        panelObjs.forEach(o => o.setDepth(10));
        mostrarPanel(false);

        boton.setDepth(7);
        botonOpciones.setDepth(7);
        botonCredits.setDepth(7);
        
       logo.setDepth(55);

    }

}