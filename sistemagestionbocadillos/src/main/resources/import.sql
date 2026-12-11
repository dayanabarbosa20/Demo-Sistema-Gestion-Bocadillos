CREATE TABLE IF NOT EXISTS productos (
    id_producto INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT,
    precio REAL,
    estado TEXT DEFAULT 'Activo',
    cantidad INTEGER
);

CREATE TABLE IF NOT EXISTS pedido (
    id_pedido INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente TEXT NOT NULL,
    producto TEXT,
    fecha TEXT NOT NULL,
    total NUMERIC NOT NULL DEFAULT 0.00,
    estado TEXT DEFAULT 'Pendiente'
);

CREATE TABLE IF NOT EXISTS proveedor (
    id_proveedor INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT,
    insumo TEXT,
    telefono TEXT,
    correo TEXT,
    estado TEXT
);

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    rol TEXT NOT NULL DEFAULT 'Operario',
    estado TEXT DEFAULT 'Activo',
    email TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS produccion (
    id_produccion INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo_lote TEXT,
    id_producto INTEGER NOT NULL,
    cantidad INTEGER NOT NULL DEFAULT 0,
    fecha TEXT NOT NULL,
    estado TEXT,
    CONSTRAINT fk_produccion_productos FOREIGN KEY (id_producto)
        REFERENCES productos (id_producto) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS inventario (
    id_inventario INTEGER PRIMARY KEY AUTOINCREMENT,
    id_producto INTEGER NOT NULL,
    cantidad INTEGER NOT NULL DEFAULT 0,
    estado TEXT DEFAULT 'Disponible',
    CONSTRAINT fk_inventario_productos FOREIGN KEY (id_producto)
        REFERENCES productos (id_producto) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS detalle_pedido (
    id_detalle INTEGER PRIMARY KEY AUTOINCREMENT,
    id_pedido INTEGER NOT NULL,
    id_producto INTEGER NOT NULL,
    cantidad INTEGER NOT NULL DEFAULT 1,
    precio_unitario NUMERIC NOT NULL,
    CONSTRAINT fk_detalle_pedido FOREIGN KEY (id_pedido)
        REFERENCES pedido (id_pedido) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_detalle_productos FOREIGN KEY (id_producto)
        REFERENCES productos (id_producto) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS fk_detalle_pedido ON detalle_pedido (id_pedido);
CREATE INDEX IF NOT EXISTS fk_detalle_productos ON detalle_pedido (id_producto);
CREATE INDEX IF NOT EXISTS fk_inventario_productos ON inventario (id_producto);
CREATE INDEX IF NOT EXISTS fk_produccion_productos ON produccion (id_producto);