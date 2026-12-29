
export default class Inventario
{
    constructor()
    {
        //guardo los objetos del jugador en un array
        this.objetos = [];
    }

    //añado un objeto al inventario
    agregarObjeto(objeto)
    {
        if (this.objetos.length >= 3)
        {
            return false;
        }

        this.objetos.push(objeto);

            return true;
        }

    //elimino un objeto por su posición
    eliminarObjeto(indice)
    {
        this.objetos.splice(indice, 1);
    }

    //devuelvo los objetos del inventario
    obtenerObjetos()
    {
        return this.objetos;
    }
}