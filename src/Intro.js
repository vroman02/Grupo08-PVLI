
export default class Intro extends Phaser.Scene
{
    constructor()
    {
        super({ key: 'intro' });
    }

    preload()
    {
        //cargo los logos de la intro
        this.load.image('logo-grupo', 'assets/intro/logo-grupo.png');
        this.load.image('logo-phaser', 'assets/intro/logo-phaser.png');

        //precargo los recursos del menú x que si no  se queda pillado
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

        newFont.load().then(function (loaded)
        {
            document.fonts.add(loaded);
        }).catch(function (error)
        {
            return error;
        });
    }

    create()
    {
        this.cameras.main.setBackgroundColor('#000000');

        const logoGrupo = this.add.image(480, 270, 'logo-grupo');
        const logoPhaser = this.add.image(480, 270, 'logo-phaser');

        logoGrupo.setAlpha(0);
        logoPhaser.setAlpha(0);

        //tamaño máximo de los logos
        const escalaGrupo = Math.min(750 / logoGrupo.width, 420 / logoGrupo.height);
        const escalaPhaser = Math.min(750 / logoPhaser.width, 420 / logoPhaser.height);

        logoGrupo.setScale(escalaGrupo * 0.85);
        logoPhaser.setScale(escalaPhaser * 0.85);

        //muestro el logo del grupo
        this.mostrarLogo(logoGrupo, escalaGrupo, () =>
        {
            this.time.delayedCall(500, () =>
            {
                //muestro el logo de phaser
                this.mostrarLogo(logoPhaser, escalaPhaser, () =>
                {
                    this.time.delayedCall(500, () =>
                    {
                        this.scene.start('menu-principal');
                    });
                });
            });
        });
    }

    mostrarLogo(logo, escalaFinal, alTerminar)
    {
        //el logo aparece y aumenta de tamaño
        this.tweens.add({
            targets: logo,
            alpha: 1,
            scaleX: escalaFinal,
            scaleY: escalaFinal,
            duration: 1500,
            ease: 'Sine.easeOut',
            onComplete: () =>
            {
                //mantengo el logo visible
                this.time.delayedCall(1200, () =>
                {
                    //fundido a negro
                    this.tweens.add({
                        targets: logo,
                        alpha: 0,
                        duration: 1200,
                        ease: 'Sine.easeInOut',
                        onComplete: alTerminar
                    });
                });
            }
        });
    }
}
