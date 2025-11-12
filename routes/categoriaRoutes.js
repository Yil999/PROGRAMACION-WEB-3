import express from 'express';
import { 
    mostrarCategorias, 
    insertarCategoria, 
    mostrarCategoria, 
    actualizarCategoria, 
    eliminarCategoria 
} from '../controladores/categoriaControlador.js';

const router = express.Router();

router.get('/', mostrarCategorias);
router.post('/', insertarCategoria);
router.get('/:id', mostrarCategoria);
router.put('/:id', actualizarCategoria);
router.delete('/:id', eliminarCategoria);

export default router;