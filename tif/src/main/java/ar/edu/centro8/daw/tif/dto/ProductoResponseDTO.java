package ar.edu.centro8.daw.tif.dto;

import ar.edu.centro8.daw.tif.model.Producto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * DTO de salida para representar un Producto en la API JSON.
 * Contiene la regla de negocio de calculo del estado de stock.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductoResponseDTO {

    private Long id;
    private String nombre;
    private String descripcion;
    private String categoria;
    private String marca;
    private String imagen;
    private BigDecimal precio;
    private Integer stock;
    private String estadoStock;

    public static ProductoResponseDTO fromEntity(Producto producto) {
        return ProductoResponseDTO.builder()
                .id(producto.getId())
                .nombre(producto.getNombre())
                .descripcion(producto.getDescripcion())
                .categoria(producto.getCategoria())
                .marca(producto.getMarca())
                .imagen(producto.getImagen())
                .precio(producto.getPrecio())
                .stock(producto.getStock())
                .estadoStock(calcularEstadoStock(producto.getStock()))
                .build();
    }

    /**
     * REGLA DE NEGOCIO EN EL RESPONSE DTO:
     * Clasifica automaticamente el nivel de disponibilidad del producto segun su stock actual.
     */
    public static String calcularEstadoStock(Integer stock) {
        if (stock == null || stock <= 0) {
            return "SIN_STOCK";
        }
        if (stock <= 5) {
            return "STOCK_BAJO";
        }
        return "DISPONIBLE";
    }
}
