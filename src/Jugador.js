import Inventario from "./Inventario.js";

export default class Jugador 
{
    constructor(id, color) 
    {
        this.id = id;
        this.color = color;         //TEMPORAL: Diferenciarlos por color (no soy racista lo juro)
        this.esperanzaVida = 100;
        this.inventario = new Inventario();
        this.posicion = 0;          //Posición en el tablero
        this.sprite = null;         //Asignar cuando se crea el tablero
    }
}