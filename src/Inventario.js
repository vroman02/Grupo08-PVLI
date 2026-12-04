import {variablesSingleton} from "./VariablesGlobales.js";

export default class Inventario
{
    constructor()
    {
        //guardo los objetos del jugador en un array
        this.objetos = [];
        variablesSingleton.InventarioLleno = false;
    }

    //añado un objeto al inventario
    agregarObjeto(objeto)
    {
        if (variablesSingleton.InventarioLleno)
        {
            return false;
        }

        this.objetos.push(objeto);

        if (this.objetos.length >= 3)
        {
            variablesSingleton.InventarioLleno = true;
        }
        else
        {
            variablesSingleton.InventarioLleno = false;
        }

        return true;
    }

    //elimino un objeto por su posición
    eliminarObjeto(indice)
    {
        this.objetos.splice(indice, 1);

        if (this.objetos.length >= 3)
        {
            variablesSingleton.InventarioLleno = true;
        }
        else
        {
            variablesSingleton.InventarioLleno = false;
        }
    }

    //devuelvo los objetos del inventario
    obtenerObjetos()
    {
        return this.objetos;
    }
}