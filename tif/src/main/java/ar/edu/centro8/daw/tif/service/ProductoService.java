package ar.edu.centro8.daw.tif.service;

import ar.edu.centro8.daw.tif.dto.ProductoRequestDTO;
import ar.edu.centro8.daw.tif.dto.ProductoResponseDTO;
import ar.edu.centro8.daw.tif.exception.ResourceNotFoundException;
import ar.edu.centro8.daw.tif.model.Producto;
import ar.edu.centro8.daw.tif.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Servicio CRUD para la gestion de productos.
 */
@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;

    @Transactional(readOnly = true)
    public List<ProductoResponseDTO> listarTodos() {
        return productoRepository.findAll().stream()
                .map(ProductoResponseDTO::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponseDTO obtenerPorId(Long id) {
        return ProductoResponseDTO.fromEntity(buscarEntidadPorId(id));
    }

    @Transactional
    public ProductoResponseDTO crear(ProductoRequestDTO dto) {
        Producto producto = Producto.builder()
                .nombre(dto.getNombre().trim())
                .descripcion(dto.getDescripcion())
                .categoria(dto.getCategoria().trim().toUpperCase())
                .marca(dto.getMarca() != null ? dto.getMarca().trim() : null)
                .imagen(dto.getImagen() != null ? dto.getImagen().trim() : null)
                .precio(dto.getPrecio())
                .stock(dto.getStock())
                .build();
        return ProductoResponseDTO.fromEntity(productoRepository.save(producto));
    }

    @Transactional
    public ProductoResponseDTO actualizar(Long id, ProductoRequestDTO dto) {
        Producto producto = buscarEntidadPorId(id);
        producto.setNombre(dto.getNombre().trim());
        producto.setDescripcion(dto.getDescripcion());
        producto.setCategoria(dto.getCategoria().trim().toUpperCase());
        producto.setMarca(dto.getMarca() != null ? dto.getMarca().trim() : null);
        producto.setImagen(dto.getImagen() != null ? dto.getImagen().trim() : null);
        producto.setPrecio(dto.getPrecio());
        producto.setStock(dto.getStock());
        return ProductoResponseDTO.fromEntity(productoRepository.save(producto));
    }

    @Transactional
    public void eliminar(Long id) {
        Producto producto = buscarEntidadPorId(id);
        productoRepository.delete(producto);
    }

    @Transactional(readOnly = true)
    public Producto buscarEntidadPorId(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado con id: " + id));
    }
}
