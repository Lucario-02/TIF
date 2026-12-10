package ar.edu.centro8.daw.tif.dto;

import ar.edu.centro8.daw.tif.model.Venta;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * DTO de salida para representar una Venta en la API JSON.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VentaResponseDTO {

    private Long id;
    private Long clienteId;
    private String clienteNombreCompleto;
    private Long productoId;
    private String productoNombre;
    private Integer cantidad;
    private String medioPago;
    private BigDecimal precioUnitario;
    private BigDecimal descuentoAplicado;
    private BigDecimal total;
    private LocalDateTime fecha;

    public static VentaResponseDTO fromEntity(Venta venta) {
        String nombreCompleto = venta.getCliente().getNombre() + " " + venta.getCliente().getApellido();
        return VentaResponseDTO.builder()
                .id(venta.getId())
                .clienteId(venta.getCliente().getId())
                .clienteNombreCompleto(nombreCompleto)
                .productoId(venta.getProducto().getId())
                .productoNombre(venta.getProducto().getNombre())
                .cantidad(venta.getCantidad())
                .medioPago(venta.getMedioPago())
                .precioUnitario(venta.getPrecioUnitario())
                .descuentoAplicado(venta.getDescuentoAplicado())
                .total(venta.getTotal())
                .fecha(venta.getFecha())
                .build();
    }
}
