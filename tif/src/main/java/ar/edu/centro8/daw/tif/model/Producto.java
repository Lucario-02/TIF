package ar.edu.centro8.daw.tif.model;

import ar.edu.centro8.daw.tif.exception.BusinessRuleException;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Entidad de dominio que representa un producto comercializable.
 */
@Entity
@Table(name = "productos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String nombre;

    @Column(length = 500)
    private String descripcion;

    @Column(nullable = false, length = 60)
    private String categoria;

    @Column(length = 60)
    private String marca;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String imagen;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal precio;

    @Column(nullable = false)
    private Integer stock;

    /**
     * REGLA DE DOMINIO EN EL MODELO (Producto):
     * Garantiza la invariante de stock no negativo al registrar una salida de inventario.
     */
    public void descontarStock(int cantidad) {
        if (cantidad <= 0) {
            throw new BusinessRuleException("La cantidad a descontar debe ser mayor a cero.");
        }
        int stockActual = this.stock != null ? this.stock : 0;
        if (stockActual < cantidad) {
            throw new BusinessRuleException(
                    "Stock insuficiente para el producto '" + this.nombre + "'. Disponible: " + stockActual
            );
        }
        this.stock = stockActual - cantidad;
    }

    /**
     * Restaura unidades al stock cuando se anula o modifica una venta existente.
     */
    public void reponerStock(int cantidad) {
        if (cantidad <= 0) {
            throw new BusinessRuleException("La cantidad a reponer debe ser mayor a cero.");
        }
        int stockActual = this.stock != null ? this.stock : 0;
        this.stock = stockActual + cantidad;
    }
}
