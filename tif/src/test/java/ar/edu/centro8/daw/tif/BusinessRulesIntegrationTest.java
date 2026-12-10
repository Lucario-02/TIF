package ar.edu.centro8.daw.tif;

import ar.edu.centro8.daw.tif.dto.ClienteRequestDTO;
import ar.edu.centro8.daw.tif.dto.ProductoRequestDTO;
import ar.edu.centro8.daw.tif.dto.ProductoResponseDTO;
import ar.edu.centro8.daw.tif.dto.VentaRequestDTO;
import ar.edu.centro8.daw.tif.dto.VentaResponseDTO;
import ar.edu.centro8.daw.tif.exception.BusinessRuleException;
import ar.edu.centro8.daw.tif.model.Producto;
import ar.edu.centro8.daw.tif.service.ClienteService;
import ar.edu.centro8.daw.tif.service.ProductoService;
import ar.edu.centro8.daw.tif.service.VentaService;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class BusinessRulesIntegrationTest {

    @Autowired
    private ProductoService productoService;

    @Autowired
    private ClienteService clienteService;

    @Autowired
    private VentaService ventaService;

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    @DisplayName("Regla RequestDTO: Validar que el medio de pago EFECTIVO no permita más de 20 unidades")
    void testReglaRequestDTO_EfectivoMax20() {
        VentaRequestDTO dtoInvalido = VentaRequestDTO.builder()
                .clienteId(1L)
                .productoId(1L)
                .cantidad(21)
                .medioPago("EFECTIVO")
                .build();

        var violaciones = validator.validate(dtoInvalido);
        assertFalse(violaciones.isEmpty(), "Debe fallar la validación si cantidad > 20 en EFECTIVO");

        VentaRequestDTO dtoValido = VentaRequestDTO.builder()
                .clienteId(1L)
                .productoId(1L)
                .cantidad(20)
                .medioPago("EFECTIVO")
                .build();
        assertTrue(validator.validate(dtoValido).isEmpty(), "Debe pasar la validación con cantidad <= 20 en EFECTIVO");

        VentaRequestDTO dtoTarjeta = VentaRequestDTO.builder()
                .clienteId(1L)
                .productoId(1L)
                .cantidad(50)
                .medioPago("TARJETA")
                .build();
        assertTrue(validator.validate(dtoTarjeta).isEmpty(), "Debe pasar con cantidad > 20 si es TARJETA");
    }

    @Test
    @DisplayName("Regla ResponseDTO: Cálculo dinámico del estado del stock")
    void testReglaResponseDTO_CalculoEstadoStock() {
        assertEquals("SIN_STOCK", ProductoResponseDTO.calcularEstadoStock(0));
        assertEquals("SIN_STOCK", ProductoResponseDTO.calcularEstadoStock(-2));
        assertEquals("SIN_STOCK", ProductoResponseDTO.calcularEstadoStock(null));

        assertEquals("STOCK_BAJO", ProductoResponseDTO.calcularEstadoStock(1));
        assertEquals("STOCK_BAJO", ProductoResponseDTO.calcularEstadoStock(5));

        assertEquals("DISPONIBLE", ProductoResponseDTO.calcularEstadoStock(6));
        assertEquals("DISPONIBLE", ProductoResponseDTO.calcularEstadoStock(100));
    }

    @Test
    @DisplayName("Regla de Dominio (Producto): Descuento de stock no negativo")
    void testReglaDominio_DescontarStockInvalido() {
        Producto producto = Producto.builder()
                .nombre("Auriculares")
                .stock(5)
                .build();

        assertThrows(BusinessRuleException.class, () -> producto.descontarStock(10));
        assertThrows(BusinessRuleException.class, () -> producto.descontarStock(0));
        assertThrows(BusinessRuleException.class, () -> producto.descontarStock(-1));

        producto.descontarStock(3);
        assertEquals(2, producto.getStock());
    }

    @Test
    @DisplayName("Regla de Negocio en Service: Descuento 10% por cantidad >= 10 unidades")
    void testReglaService_DescuentoPorVolumen() {
        var cliente = clienteService.crear(ClienteRequestDTO.builder()
                .nombre("Mariana")
                .apellido("Pérez")
                .dni("40111222")
                .email("mariana@example.com")
                .build());

        var producto = productoService.crear(ProductoRequestDTO.builder()
                .nombre("Mouse Gamer")
                .categoria("PERIFERICOS")
                .precio(new BigDecimal("1000.00"))
                .stock(50)
                .build());

        // Compra de 5 unidades (Sin descuento)
        VentaResponseDTO vSinDesc = ventaService.crear(VentaRequestDTO.builder()
                .clienteId(cliente.getId())
                .productoId(producto.getId())
                .cantidad(5)
                .medioPago("TARJETA")
                .build());

        assertEquals(new BigDecimal("0.00"), vSinDesc.getDescuentoAplicado());
        assertEquals(new BigDecimal("5000.00"), vSinDesc.getTotal());

        // Compra de 10 unidades (Aplica 10% de descuento)
        VentaResponseDTO vConDesc = ventaService.crear(VentaRequestDTO.builder()
                .clienteId(cliente.getId())
                .productoId(producto.getId())
                .cantidad(10)
                .medioPago("TARJETA")
                .build());

        // 10 * 1000 = 10000, 10% descuento = 1000, Total = 9000
        assertEquals(new BigDecimal("1000.00"), vConDesc.getDescuentoAplicado());
        assertEquals(new BigDecimal("9000.00"), vConDesc.getTotal());
    }
}
