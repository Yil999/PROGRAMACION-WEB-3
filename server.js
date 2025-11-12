import express from 'express';
import mysql from 'mysql2/promise';

const app = express();
app.use(express.json());

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',                    
    port: 3306
});

// Función para crear tablas si no existen
async function crearTablas() {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS categorias (
                id INT AUTO_INCREMENT PRIMARY KEY, 
                nombre VARCHAR(100) NOT NULL, 
                descripcion VARCHAR(255), 
                fecha_alta DATETIME DEFAULT CURRENT_TIMESTAMP, 
                fecha_act DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        await db.query(`
            CREATE TABLE IF NOT EXISTS productos (
                id INT AUTO_INCREMENT PRIMARY KEY, 
                nombre VARCHAR(100) NOT NULL, 
                precio DECIMAL(10,2) NOT NULL, 
                stock INT NOT NULL, 
                categoria_id INT NOT NULL, 
                fecha_alta DATETIME DEFAULT CURRENT_TIMESTAMP, 
                fecha_act DATETIME DEFAULT CURRENT_TIMESTAMP, 
                FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE CASCADE
            )
        `);
        
        console.log(' Tablas verificadas/creadas en MariaDB');
    } catch (error) {
        console.error('Error creando tablas:', error);
    }
}

// Insertar datos de ejemplo
async function insertarDatosEjemplo() {
    try {
        const [categorias] = await db.query('SELECT * FROM categorias');
        if (categorias.length === 0) {
            await db.query(`
                INSERT INTO categorias (nombre, descripcion) VALUES 
                ('Electrónica', 'Dispositivos electrónicos y gadgets'),
                ('Oficina', 'Material y accesorios de oficina')
            `);
            
            await db.query(`
                INSERT INTO productos (nombre, precio, stock, categoria_id) VALUES 
                ('Laptop', 1500.50, 10, 1),
                ('Mouse', 25.99, 50, 1),
                ('Cuaderno', 5.00, 100, 2),
                ('Lapicero', 1.50, 200, 2)
            `);
            
            console.log(' Datos de ejemplo insertados');
        }
    } catch (error) {
        console.error('Error insertando datos:', error);
    }
}

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ 
        message: '¡API con MariaDB funcionando!',
        database: 'MariaDB',
        endpoints: {
            categorias: 'GET /categorias',
            productos: 'GET /productos'
        }
    });
});

// ==================== ENDPOINTS DE CATEGORÍAS ====================

// 1. POST /categorias
app.post('/categorias', async (req, res) => {
    try {
        const { nombre, descripcion } = req.body;
        if (!nombre) return res.status(400).json({ error: "Nombre obligatorio" });

        const [resultado] = await db.query(
            'INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)',
            [nombre, descripcion]
        );
        
        res.status(201).json({ 
            id: resultado.insertId, 
            message: "Categoría creada" 
        });
    } catch (error) {
        res.status(500).json({ error: "Error al crear categoría" });
    }
});

// 2. GET /categorias
app.get('/categorias', async (req, res) => {
    try {
        const [categorias] = await db.query('SELECT * FROM categorias');
        res.json(categorias);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener categorías" });
    }
});

// 3. GET /categorias/:id
app.get('/categorias/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [categoria] = await db.query('SELECT * FROM categorias WHERE id = ?', [id]);
        
        if (categoria.length === 0) return res.status(404).json({ error: "Categoría no encontrada" });
        
        const [productos] = await db.query('SELECT * FROM productos WHERE categoria_id = ?', [id]);
        res.json({ ...categoria[0], productos });
    } catch (error) {
        res.status(500).json({ error: "Error al obtener categoría" });
    }
});

// 4. PUT /categorias/:id
app.put('/categorias/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, descripcion } = req.body;
        if (!nombre) return res.status(400).json({ error: "Nombre obligatorio" });

        const [resultado] = await db.query(
            'UPDATE categorias SET nombre = ?, descripcion = ?, fecha_act = CURRENT_TIMESTAMP WHERE id = ?',
            [nombre, descripcion, id]
        );
        
        if (resultado.affectedRows === 0) return res.status(404).json({ error: "Categoría no encontrada" });
        res.json({ message: "Categoría actualizada" });
    } catch (error) {
        res.status(500).json({ error: "Error al actualizar categoría" });
    }
});

// 5. DELETE /categorias/:id
app.delete('/categorias/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [resultado] = await db.query('DELETE FROM categorias WHERE id = ?', [id]);
        
        if (resultado.affectedRows === 0) return res.status(404).json({ error: "Categoría no encontrada" });
        res.json({ message: "Categoría eliminada" });
    } catch (error) {
        res.status(500).json({ error: "Error al eliminar categoría" });
    }
});

// ==================== ENDPOINTS DE PRODUCTOS ====================

// 6. POST /productos
app.post('/productos', async (req, res) => {
    try {
        const { nombre, precio, stock, categoria_id } = req.body;
        
        if (!nombre || !precio || !stock || !categoria_id) {
            return res.status(400).json({ error: "Todos los campos son obligatorios" });
        }
        if (precio < 0 || stock < 0) {
            return res.status(400).json({ error: "Precio y stock no pueden ser negativos" });
        }

        const [resultado] = await db.query(
            'INSERT INTO productos (nombre, precio, stock, categoria_id) VALUES (?, ?, ?, ?)',
            [nombre, precio, stock, categoria_id]
        );
        
        res.status(201).json({ 
            id: resultado.insertId, 
            message: "Producto creado" 
        });
    } catch (error) {
        res.status(500).json({ error: "Error al crear producto" });
    }
});

// 7. GET /productos
app.get('/productos', async (req, res) => {
    try {
        const [productos] = await db.query(`
            SELECT p.*, c.nombre as categoria_nombre 
            FROM productos p 
            INNER JOIN categorias c ON p.categoria_id = c.id
        `);
        res.json(productos);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener productos" });
    }
});

// 8. GET /productos/:id
app.get('/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [producto] = await db.query(`
            SELECT p.*, c.nombre as categoria_nombre 
            FROM productos p 
            INNER JOIN categorias c ON p.categoria_id = c.id 
            WHERE p.id = ?
        `, [id]);
        
        if (producto.length === 0) return res.status(404).json({ error: "Producto no encontrado" });
        res.json(producto[0]);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener producto" });
    }
});

// 9. PUT /productos/:id
app.put('/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, precio, stock, categoria_id } = req.body;
        
        if (!nombre || !precio || !stock || !categoria_id) {
            return res.status(400).json({ error: "Todos los campos son obligatorios" });
        }
        if (precio < 0 || stock < 0) {
            return res.status(400).json({ error: "Precio y stock no pueden ser negativos" });
        }

        const [resultado] = await db.query(
            'UPDATE productos SET nombre = ?, precio = ?, stock = ?, categoria_id = ?, fecha_act = CURRENT_TIMESTAMP WHERE id = ?',
            [nombre, precio, stock, categoria_id, id]
        );
        
        if (resultado.affectedRows === 0) return res.status(404).json({ error: "Producto no encontrado" });
        res.json({ message: "Producto actualizado" });
    } catch (error) {
        res.status(500).json({ error: "Error al actualizar producto" });
    }
});

// 10. PATCH /productos/:id/stock
app.patch('/productos/:id/stock', async (req, res) => {
    try {
        const { id } = req.params;
        const { cantidad } = req.body;
        
        if (cantidad === undefined) return res.status(400).json({ error: "Cantidad obligatoria" });
        if (typeof cantidad !== 'number') return res.status(400).json({ error: "Cantidad debe ser número" });

        const [producto] = await db.query('SELECT stock FROM productos WHERE id = ?', [id]);
        if (producto.length === 0) return res.status(404).json({ error: "Producto no encontrado" });
        
        const nuevoStock = producto[0].stock + cantidad;
        if (nuevoStock < 0) return res.status(400).json({ error: "Stock no puede ser negativo" });
        
        await db.query('UPDATE productos SET stock = ?, fecha_act = CURRENT_TIMESTAMP WHERE id = ?', [nuevoStock, id]);
        
        res.json({ 
            message: "Stock actualizado",
            stock_anterior: producto[0].stock,
            stock_actual: nuevoStock
        });
    } catch (error) {
        res.status(500).json({ error: "Error al actualizar stock" });
    }
});

// Iniciar servidor
const PORT = 3000;
async function iniciarServidor() {
    try {
        await crearTablas();
        await insertarDatosEjemplo();
        
        app.listen(PORT, () => {
            console.log(` Servidor con MariaDB en http://localhost:${PORT}`);
            console.log(` Categorias: http://localhost:${PORT}/categorias`);
            console.log(` Productos: http://localhost:${PORT}/productos`);
        });
    } catch (error) {
        console.error('Error al iniciar servidor:', error);
    }
}

iniciarServidor();