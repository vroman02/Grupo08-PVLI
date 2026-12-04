import VariablesGlobales from "./VariablesGlobales.js";

export default class Inventario
{
    constructor()
    {
        //guardo los objetos del jugador en un array
        this.objetos = [];
        VariablesGlobales.InventarioLleno = false;
    }

    //añado un objeto al inventario
    agregarObjeto(objeto)
    {
        if (VariablesGlobales.InventarioLleno)
        {
            return false;
        }

        this.objetos.push(objeto);

        if (this.objetos.length >= 3)
        {
            VariablesGlobales.InventarioLleno = true;
        }
        else
        {
            VariablesGlobales.InventarioLleno = false;
        }

        return true;
    }

    //elimino un objeto por su posición
    eliminarObjeto(indice)
    {
        this.objetos.splice(indice, 1);

        if (this.objetos.length >= 3)
        {
            VariablesGlobales.InventarioLleno = true;
        }
        else
        {
            VariablesGlobales.InventarioLleno = false;
        }
    }

    //devuelvo los objetos del inventario
    obtenerObjetos()
    {
        return this.objetos;
    }
}