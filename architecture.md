# Arquitectura de VivO

**Grupo 08 — NoloJuegos**  
**Programación de Videojuegos en Lenguajes Interpretados (PVLI)**

## Organización

VivO está desarrollado en JavaScript con **Phaser 4.2.1**. El proyecto se divide en escenas, cada una encargada de una pantalla o actividad del juego.

- `index.html`: página desde la que se ejecuta el juego.
- `src/Game.js`: configuración de Phaser y registro de escenas.
- `src/`: escenas y clases auxiliares del juego.
- `assets/`: imágenes, sonidos, fuentes y otros recursos.
- `VariablesGlobales.js`: estado compartido, como el jugador actual y el modo infierno.

## Diagrama de escenas

<img width="1012" height="917" alt="diagrama" src="https://github.com/user-attachments/assets/774ee96b-1f15-42d5-a0ec-2adf6e2d733c" />

El diagrama resume las rutas principales. La pantalla de carga inicia el tablero o el selector según el destino recibido. Los minijuegos pueden ejecutarse desde el selector o durante una partida.

## Componentes principales

| Componente | Función |
|---|---|
| `TableroPrincipal` | Controla el recorrido, los turnos y los eventos de las casillas. |
| `Jugador` e `Inventario` | Gestionan los datos de cada jugador y sus objetos. |
| `Tienda` | Permite comprar objetos durante la partida. |
| `ZonaApuestas`, `Ruleta` y `Ruleta_Rusa` | Gestionan las apuestas y sus resultados. |
| Minijuegos | Seis escenas independientes: Bomba, Kendama, Limpieza, Pesca, Profesor y Shooter. |
| `VariablesGlobales` | Comparte el estado entre escenas y permite volver al tablero. |
| `OverlayInfierno` | Muestra el efecto visual del modo infierno sobre otras escenas. |

## Funcionamiento

Las escenas se comunican mediante el gestor de escenas de Phaser. Al entrar en la tienda o en las apuestas, el tablero queda pausado y se reanuda al volver. Al entrar en un minijuego desde la partida, el tablero se conserva para continuar después.

Las clases auxiliares separan parte de la lógica de las escenas. Por ejemplo, el tablero utiliza `Jugador` e `Inventario`, y algunos minijuegos cuentan con clases propias para sus elementos.
