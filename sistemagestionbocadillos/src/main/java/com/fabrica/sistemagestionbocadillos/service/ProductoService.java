package com.fabrica.sistemagestionbocadillos.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/**
 * Servicio encargado de reiniciar la secuencia autoincremental de productos en SQLite.
 */
@Service
public class ProductoService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public void reiniciarSecuenciaProductos() {
        jdbcTemplate.execute("DELETE FROM sqlite_sequence WHERE name IN ('productos', 'producto')");
    }
}