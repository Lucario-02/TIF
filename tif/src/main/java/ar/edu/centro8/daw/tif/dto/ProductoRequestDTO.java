package ar.edu.centro8.daw.tif.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * DTO de entrada para crear o actualizar un Producto.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductoRequestDTO {

    @NotBlank(message = "El nombre del producto es obligatorio.")
    @Size(max = 120, message = "El nombre no puede superar los 120 caracteres.")
    private String nombre;

    @Size(max = 500, message = "La descripcion no puede superar los 500 caracteres.")
    private String descripcion;

    @NotBlank(message = "La categoria del producto es obligatoria.")
    @Size(max = 60, message = "La categoria no puede superar los 60 caracteres.")
    private String categoria;

    @Size(max = 60, message = "La marca no puede superar los 60 caracteres.")
    private String marca;

    private String imagen;

    @NotNull(message = "El precio es obligatorio.")
    @DecimalMin(value = "0.01", message = "El precio debe ser mayor a 0.")
    private BigDecimal precio;

    @NotNull(message = "El stock es obligatorio.")
    @Min(value = 0, message = "El stock inicial no puede ser negativo.")
    private Integer stock;
}
