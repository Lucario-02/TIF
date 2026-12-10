package ar.edu.centro8.daw.tif.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO de entrada para crear o actualizar una Venta.
 * Contiene la regla de negocio del RequestDTO.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VentaRequestDTO {

    @NotNull(message = "El id del cliente es obligatorio.")
    @Positive(message = "El id del cliente debe ser positivo.")
    private Long clienteId;

    @NotNull(message = "El id del producto es obligatorio.")
    @Positive(message = "El id del producto debe ser positivo.")
    private Long productoId;

    @NotNull(message = "La cantidad es obligatoria.")
    @Min(value = 1, message = "La cantidad debe ser al menos 1.")
    private Integer cantidad;

    @NotBlank(message = "El medio de pago es obligatorio.")
    @Pattern(
            regexp = "(?i)EFECTIVO|TARJETA|TRANSFERENCIA",
            message = "El medio de pago debe ser EFECTIVO, TARJETA o TRANSFERENCIA."
    )
    private String medioPago;

    /**
     * REGLA DE NEGOCIO EN EL REQUEST DTO:
     * Para pagos en EFECTIVO la cantidad maxima permitida por operacion es de 20 unidades.
     */
    @AssertTrue(message = "Regla de negocio (RequestDTO): para pagos en EFECTIVO la cantidad maxima permitida por operacion es de 20 unidades.")
    public boolean isCantidadValidaParaMedioPago() {
        if (cantidad == null || medioPago == null) {
            return true;
        }
        return !("EFECTIVO".equalsIgnoreCase(medioPago.trim()) && cantidad > 20);
    }
}
