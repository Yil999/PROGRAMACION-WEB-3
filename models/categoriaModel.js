import { db } from '../config/db.js';

export const obtenerTodas = async () => {
    const [resultado] = await db.query('SELECT * FROM categorias');
    return resultado;
};

export const insertar = async (categoria) => {
    const { nombre, descripcion } = categoria;
    const [resultado] = await db.query(
        'INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)',
        [nombre, descripcion]
    );
    return { id: resultado.insertId, message: "Categoría insertada correctamente" };
};

export const obtenerPorId = async (id) => {
    const [categoria] = await db.query('SELECT * FROM categorias WHERE id = ?', [id]);
    return categoria.length > 0 ? categoria[0] : null;
};

export const obtenerConProductos = async (id) => {
    const [categoria] = await db.query('SELECT * FROM categorias WHERE id = ?', [id]);
    
    if (categoria.length === 0) return null;
    
    const [productos] = await db.query(
        'SELECT * FROM productos WHERE categoria_id = ?', 
        [id]
    );
    
    return {
        ...categoria[0],
        productos: productos
    };
};

export const actualizar = async (id, categoria) => {
    const { nombre, descripcion } = categoria;
    const [resultado] = await db.query(
        'UPDATE categorias SET nombre = ?, descripcion = ?, fecha_act = CURRENT_TIMESTAMP WHERE id = ?',
        [nombre, descripcion, id]
    );
    
    if (resultado.affectedRows === 0) {
        throw new Error("Categoría no encontrada");
    }
    
    return { message: "Categoría actualizada correctamente" };
};

export const eliminar = async (id) => {
    const [resultado] = await db.query('DELETE FROM categorias WHERE id = ?', [id]);
    
    if (resultado.affectedRows === 0) {
        throw new Error("Categoría no encontrada");
    }
    
    return { message: "Categoría y sus productos eliminados correctamente" };
};

