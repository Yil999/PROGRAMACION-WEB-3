import express from 'express';
import { 
    insertarProducto, 
    mostrarProductos, 
    mostrarProducto, 
    actualizarProducto, 
    eliminarProducto, 
    modificarStock 
} from '../controladores/productoControlador.js';

const router = express.Router();

router.post('/', insertarProducto);
router.get('/', mostrarProductos);
router.get('/:id', mostrarProducto);
router.put('/:id', actualizarProducto);
router.delete('/:id', eliminarProducto);
router.patch('/:id/stock', modificarStock);

export default router;