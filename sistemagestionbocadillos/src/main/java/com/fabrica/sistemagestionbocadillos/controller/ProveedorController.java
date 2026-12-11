package com.fabrica.sistemagestionbocadillos.controller;

import com.fabrica.sistemagestionbocadillos.model.Proveedor;
import com.fabrica.sistemagestionbocadillos.repository.ProveedorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/proveedores")
@CrossOrigin(
    origins = {"https://sistemagestionbocadillos.netlify.app", "http://localhost:5173"},
    methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS},
    allowedHeaders = "*",
    allowCredentials = "false"
)
public class ProveedorController {

    private final ProveedorRepository proveedorRepository;

    public ProveedorController(ProveedorRepository proveedorRepository) {
        this.proveedorRepository = proveedorRepository;
    }

    @GetMapping
    public List<Proveedor> listarProveedores() {
        return proveedorRepository.findAll();
    }

    @GetMapping("/{nombre}")
    public ResponseEntity<Proveedor> obtenerPorNombre(@PathVariable String nombre) {
        return proveedorRepository.findByNombre(nombre)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Proveedor> crearProveedor(@RequestBody Proveedor proveedor) {
        proveedor.setNombre(proveedor.getNombre().trim());
        proveedor.setInsumo(proveedor.getInsumo() != null ? proveedor.getInsumo().trim() : "");
        if (proveedorRepository.existsByNombreIgnoreCase(proveedor.getNombre())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        proveedor.setIdProveedor(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(proveedorRepository.save(proveedor));
    }

    @PutMapping("/id/{id}")
    public ResponseEntity<Proveedor> actualizarProveedorPorId(
            @PathVariable Long id,
            @RequestBody Proveedor detalles
    ) {
        return proveedorRepository.findById(id)
                .map(proveedor -> {
                    String nuevoNombre = detalles.getNombre().trim();
                    if (!proveedor.getNombre().equalsIgnoreCase(nuevoNombre)
                            && proveedorRepository.existsByNombreIgnoreCaseAndIdProveedorNot(nuevoNombre, id)) {
                        return ResponseEntity.status(HttpStatus.CONFLICT).<Proveedor>build();
                    }
                    proveedor.setNombre(nuevoNombre);
                    proveedor.setInsumo(detalles.getInsumo() != null ? detalles.getInsumo().trim() : "");
                    proveedor.setTelefono(detalles.getTelefono());
                    proveedor.setCorreo(detalles.getCorreo());
                    proveedor.setEstado(detalles.getEstado());
                    return ResponseEntity.ok(proveedorRepository.save(proveedor));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/id/{id}")
    public ResponseEntity<Void> eliminarProveedorPorId(@PathVariable Long id) {
        if (!proveedorRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        proveedorRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{nombre}")
    public ResponseEntity<Proveedor> actualizarProveedor(
            @PathVariable String nombre,
            @RequestBody Proveedor detalles
    ) {
        return proveedorRepository.findByNombre(nombre)
                .map(proveedor -> {
                    proveedor.setNombre(detalles.getNombre());
                    proveedor.setInsumo(detalles.getInsumo() != null ? detalles.getInsumo().trim() : "");
                    proveedor.setTelefono(detalles.getTelefono());
                    proveedor.setCorreo(detalles.getCorreo());
                    proveedor.setEstado(detalles.getEstado());
                    return ResponseEntity.ok(proveedorRepository.save(proveedor));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{nombre}")
    public ResponseEntity<Void> eliminarProveedor(@PathVariable String nombre) {
        return proveedorRepository.findByNombre(nombre)
                .map(proveedor -> {
                    proveedorRepository.delete(proveedor);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
