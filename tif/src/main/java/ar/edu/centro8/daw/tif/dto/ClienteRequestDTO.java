package ar.edu.centro8.daw.tif.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO de entrada para crear o actualizar un Cliente.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClienteRequestDTO {

    @NotBlank(message = "El nombre del cliente es obligatorio.")
    @Size(max = 80, message = "El nombre no puede superar los 80 caracteres.")
    private String nombre;

    @NotBlank(message = "El apellido del cliente es obligatorio.")
    @Size(max = 80, message = "El apellido no puede superar los 80 caracteres.")
    private String apellido;

    @NotBlank(message = "El DNI del cliente es obligatorio.")
    @Size(max = 20, message = "El DNI no puede superar los 20 caracteres.")
    private String dni;

    @NotBlank(message = "El email del cliente es obligatorio.")
    @Email(message = "El formato del email no es valido.")
    @Size(max = 150, message = "El email no puede superar los 150 caracteres.")
    private String email;

    @Size(max = 30, message = "El telefono no puede superar los 30 caracteres.")
    private String telefono;
}
