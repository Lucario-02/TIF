package ar.edu.centro8.daw.tif.service;

import ar.edu.centro8.daw.tif.dto.VentaRequestDTO;
import ar.edu.centro8.daw.tif.dto.VentaResponseDTO;
import ar.edu.centro8.daw.tif.exception.ResourceNotFoundException;
import ar.edu.centro8.daw.tif.model.Cliente;
import ar.edu.centro8.daw.tif.model.Producto;
import ar.edu.centro8.daw.tif.model.Venta;
import ar.edu.centro8.daw.tif.repository.VentaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Servicio CRUD para la gestion de ventas.
 * Contiene la UNICA regla de negocio de la capa Service.
 */
@Service
@RequiredArgsConstructor
public class VentaService {

    private static final int CANTIDAD_MINIMA_DESCUENTO = 10;
    private static final BigDecimal PORCENTAJE_DESCUENTO_VOLUMEN = new BigDecimal("0.10");

    private final VentaRepository ventaRepository;
    private final ClienteService clienteService;
    private final ProductoService productoService;

    @Transactional(readOnly = true)
    public List<VentaResponseDTO> listarTodas() {
        return ventaRepository.findAll().stream()
                .map(VentaResponseDTO::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public VentaResponseDTO obtenerPorId(Long id) {
        return VentaResponseDTO.fromEntity(buscarEntidadPorId(id));
    }

    @Transactional
    public VentaResponseDTO crear(VentaRequestDTO dto) {
        Cliente cliente = clienteService.buscarEntidadPorId(dto.getClienteId());
        Producto producto = productoService.buscarEntidadPorId(dto.getProductoId());

        // Delega la regla de dominio al modelo Producto
        producto.descontarStock(dto.getCantidad());

        BigDecimal precioUnitario = producto.getPrecio();
        BigDecimal subtotal = precioUnitario.multiply(BigDecimal.valueOf(dto.getCantidad()));
        BigDecimal descuento = calcularDescuentoPorVolumen(subtotal, dto.getCantidad());
        BigDecimal total = subtotal.subtract(descuento).setScale(2, RoundingMode.HALF_UP);

        Venta venta = Venta.builder()
                .cliente(cliente)
                .producto(producto)
                .cantidad(dto.getCantidad())
                .medioPago(dto.getMedioPago().trim().toUpperCase())
                .precioUnitario(precioUnitario)
                .descuentoAplicado(descuento)
                .total(total)
                .build();

        return VentaResponseDTO.fromEntity(ventaRepository.save(venta));
    }

    @Transactional
    public VentaResponseDTO actualizar(Long id, VentaRequestDTO dto) {
        Venta venta = buscarEntidadPorId(id);

        // Restaura el stock de la venta anterior antes de aplicar los nuevos valores
        venta.getProducto().reponerStock(venta.getCantidad());

        Cliente nuevoCliente = clienteService.buscarEntidadPorId(dto.getClienteId());
        Producto nuevoProducto = productoService.buscarEntidadPorId(dto.getProductoId());

        // Delega la regla de dominio al modelo Producto
        nuevoProducto.descontarStock(dto.getCantidad());

        BigDecimal precioUnitario = nuevoProducto.getPrecio();
        BigDecimal subtotal = precioUnitario.multiply(BigDecimal.valueOf(dto.getCantidad()));
        BigDecimal descuento = calcularDescuentoPorVolumen(subtotal, dto.getCantidad());
        BigDecimal total = subtotal.subtract(descuento).setScale(2, RoundingMode.HALF_UP);

        venta.setCliente(nuevoCliente);
        venta.setProducto(nuevoProducto);
        venta.setCantidad(dto.getCantidad());
        venta.setMedioPago(dto.getMedioPago().trim().toUpperCase());
        venta.setPrecioUnitario(precioUnitario);
        venta.setDescuentoAplicado(descuento);
        venta.setTotal(total);

        return VentaResponseDTO.fromEntity(ventaRepository.save(venta));
    }

    @Transactional
    public void eliminar(Long id) {
        Venta venta = buscarEntidadPorId(id);
        venta.getProducto().reponerStock(venta.getCantidad());
        ventaRepository.delete(venta);
    }

    private Venta buscarEntidadPorId(Long id) {
        return ventaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venta no encontrada con id: " + id));
    }

    /**
     * UNICA REGLA DE NEGOCIO EN LA CAPA SERVICE:
     * Aplica un 10% de descuento por volumen cuando la venta incluye 10 o mas unidades.
     */
    private BigDecimal calcularDescuentoPorVolumen(BigDecimal subtotal, int cantidad) {
        if (cantidad >= CANTIDAD_MINIMA_DESCUENTO) {
            return subtotal.multiply(PORCENTAJE_DESCUENTO_VOLUMEN).setScale(2, RoundingMode.HALF_UP);
        }
        return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
    }
}
