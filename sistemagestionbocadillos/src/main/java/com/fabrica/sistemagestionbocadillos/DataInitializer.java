package com.fabrica.sistemagestionbocadillos;

import com.fabrica.sistemagestionbocadillos.model.Pedido;
import com.fabrica.sistemagestionbocadillos.model.Produccion;
import com.fabrica.sistemagestionbocadillos.model.Producto;
import com.fabrica.sistemagestionbocadillos.model.Proveedor;
import com.fabrica.sistemagestionbocadillos.repository.PedidoRepository;
import com.fabrica.sistemagestionbocadillos.repository.ProduccionRepository;
import com.fabrica.sistemagestionbocadillos.repository.ProductoRepository;
import com.fabrica.sistemagestionbocadillos.repository.ProveedorRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final ProductoRepository productoRepository;
    private final ProduccionRepository produccionRepository;
    private final PedidoRepository pedidoRepository;
    private final ProveedorRepository proveedorRepository;

    public DataInitializer(
            ProductoRepository productoRepository,
            ProduccionRepository produccionRepository,
            PedidoRepository pedidoRepository,
            ProveedorRepository proveedorRepository
    ) {
        this.productoRepository = productoRepository;
        this.produccionRepository = produccionRepository;
        this.pedidoRepository = pedidoRepository;
        this.proveedorRepository = proveedorRepository;
    }

    @Override
    public void run(String... args) {
        if (productoRepository.count() == 0) {
            Producto p1 = new Producto();
            p1.setNombre("Bocadillo veleño en Bijao x12");
            p1.setCategoria("Bocadillo en Hoja de Bijao");
            p1.setPrecio(8500.0);

            Producto p2 = new Producto();
            p2.setNombre("Recortes");
            p2.setCategoria("Bocadillo de Guayaba");
            p2.setPrecio(5000.0);

            Producto p3 = new Producto();
            p3.setNombre("Panelitas");
            p3.setCategoria("Dulces Combinados / Herpos");
            p3.setPrecio(6500.0);

            Producto p4 = new Producto();
            p4.setNombre("Lonja");
            p4.setCategoria("Lonja y Espejuelo");
            p4.setPrecio(12000.0);

            List<Producto> guardados = productoRepository.saveAll(List.of(p1, p2, p3, p4));

            if (produccionRepository.count() == 0) {
                Produccion l1 = new Produccion();
                l1.setCodigoLote("LOT-001");
                l1.setProducto(guardados.get(0));
                l1.setCantidad(200);
                l1.setFecha("2026-12-11");
                l1.setEstado("Pendiente");

                Produccion l2 = new Produccion();
                l2.setCodigoLote("LOT-002");
                l2.setProducto(guardados.get(2));
                l2.setCantidad(150);
                l2.setFecha("2026-12-11");
                l2.setEstado("En proceso");

                Produccion l3 = new Produccion();
                l3.setCodigoLote("LOT-003");
                l3.setProducto(guardados.get(1));
                l3.setCantidad(120);
                l3.setFecha("2026-12-10");
                l3.setEstado("Finalizado");

                Produccion l4 = new Produccion();
                l4.setCodigoLote("LOT-004");
                l4.setProducto(guardados.get(3));
                l4.setCantidad(85);
                l4.setFecha("2026-12-10");
                l4.setEstado("Finalizado");

                produccionRepository.saveAll(List.of(l1, l2, l3, l4));
            }
        }

        if (pedidoRepository.count() == 0) {
            Pedido ped1 = new Pedido();
            ped1.setCliente("Distribuidora El Portal");
            ped1.setProducto("Bocadillo veleño en Bijao x12");
            ped1.setFecha("2026-12-11");
            ped1.setTotal(170000.0);
            ped1.setEstado("Pendiente");

            Pedido ped2 = new Pedido();
            ped2.setCliente("Supermercados La Canasta");
            ped2.setProducto("Panelitas");
            ped2.setFecha("2026-12-11");
            ped2.setTotal(260000.0);
            ped2.setEstado("Pendiente");

            Pedido ped3 = new Pedido();
            ped3.setCliente("Parador Puente Nacional");
            ped3.setProducto("Lonja");
            ped3.setFecha("2026-12-10");
            ped3.setTotal(300000.0);
            ped3.setEstado("Enviado");

            Pedido ped4 = new Pedido();
            ped4.setCliente("Tienda Típica El Carare");
            ped4.setProducto("Recortes");
            ped4.setFecha("2026-12-09");
            ped4.setTotal(150000.0);
            ped4.setEstado("Entregado");

            pedidoRepository.saveAll(List.of(ped1, ped2, ped3, ped4));
        }

        if (proveedorRepository.count() == 0) {
            Proveedor prov1 = new Proveedor();
            prov1.setNombre("Hacienda la maria");
            prov1.setInsumo("Guayaba y leche");
            prov1.setTelefono("3234860974");
            prov1.setCorreo("lamaria@gmail.com");
            prov1.setEstado("Activo");

            Proveedor prov2 = new Proveedor();
            prov2.setNombre("Agrícola La Casona");
            prov2.setInsumo("Hoja de bijao curada");
            prov2.setTelefono("3107845123");
            prov2.setCorreo("ventas@lacasonavelez.com");
            prov2.setEstado("Activo");

            Proveedor prov3 = new Proveedor();
            prov3.setNombre("Ingenio Azucarero del Valle");
            prov3.setInsumo("Azúcar refinada y panela");
            prov3.setTelefono("3158429012");
            prov3.setCorreo("pedidos@ingeniovalle.com");
            prov3.setEstado("Activo");

            Proveedor prov4 = new Proveedor();
            prov4.setNombre("Empaques de Santander");
            prov4.setInsumo("Cajas de madera y etiquetas");
            prov4.setTelefono("3207654190");
            prov4.setCorreo("ventas@empaquessantander.co");
            prov4.setEstado("Activo");

            proveedorRepository.saveAll(List.of(prov1, prov2, prov3, prov4));
        }
    }
}