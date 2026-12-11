//catálogo de objetos disponibles en la tienda
const OBJETOS_TIENDA = [
{
    id: 'dado-blanco',
    nombre: 'Dado Blanco',
    descripcion: 'Un dado completamente inútil, gasta tus años si vas tan sobrado.',
    textura: 'tienda-izquierda',
    precio: 30,
    tipo: 'dado'
},
{
    id: 'dado-maldito',
    nombre: 'Dado Maldito',
    descripcion: 'Solo puedes sacar números del 1 al 3.',
    textura: 'tienda-derecha',
    precio: 15,
    tipo: 'consumible',
    efecto: 'dado-especial'
},
{
    id: 'moneda-fortuna',
    nombre: 'Moneda',
    descripcion: '50% de ganar 40 años y 50% de no hacer nada.',
    textura: 'goldcoin-heads',
    precio: 20,
    tipo: 'consumible',
    efecto: 'moneda',
    cantidad: 40
}
];

export default OBJETOS_TIENDA;
