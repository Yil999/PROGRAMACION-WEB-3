import { db } from '../config/db.js';

export const insertar = async (producto) => {
    const { nombre, precio, stock, categoria_id } = producto;
    const [resultado] = await db.query(
        'INSERT INTO productos (nombre, precio, stock, categoria_id) VALUES (?, ?, ?, ?)',
        [nombre, precio, stock, categoria_id]
    );
    return { id: resultado.insertId, message: "Producto insertado correctamente" };
};

export const obtenerTodos = async () => {
    const [resultado] = await db.query(`
        SELECT p.*, c.nombre as categoria_nombre 
        FROM productos p 
        INNER JOIN categorias c ON p.categoria_id = c.id
    `);
    return resultado;
};

export const obtenerPorId = async (id) => {
    const [producto] = await db.query(`
        SELECT p.*, c.nombre as categoria_nombre 
        FROM productos p 
        INNER JOIN categorias c ON p.categoria_id = c.id 
        WHERE p.id = ?
    `, [id]);
    
    return producto.length > 0 ? producto[0] : null;
};

export const actualizar = async (id, producto) => {
    const { nombre, precio, stock, categoria_id } = producto;
    const [resultado] = await db.query(
        'UPDATE productos SET nombre = ?, precio = ?, stock = ?, categoria_id = ?, fecha_act = CURRENT_TIMESTAMP WHERE id = ?',
        [nombre, precio, stock, categoria_id, id]
    );
    
    if (resultado.affectedRows === 0) {
        throw new Error("Producto no encontrado");
    }
    
    return { message: "Producto actualizado correctamente" };
};

export const eliminar = async (id) => {
    const [resultado] = await db.query('DELETE FROM productos WHERE id = ?', [id]);
    
    if (resultado.affectedRows === 0) {
        throw new Error("Producto no encontrado");
    }
    
    return { message: "Producto eliminado correctamente" };
};

export const actualizarStock = async (id, cantidad) => {
    const [producto] = await db.query('SELECT stock FROM productos WHERE id = ?', [id]);
    
    if (producto.length === 0) {
        throw new Error("Producto no encontrado");
    }
    
    const nuevoStock = producto[0].stock + cantidad;
    
    if (nuevoStock < 0) {
        throw new Error("Stock no puede ser negativo");
    }
    
    const [resultado] = await db.query(
        'UPDATE productos SET stock = ?, fecha_act = CURRENT_TIMESTAMP WHERE id = ?',
        [nuevoStock, id]
    );
    
    return { 
        message: "Stock actualizado correctamente",
        stock_anterior: producto[0].stock,
        stock_actual: nuevoStock
    };
};