package ar.edu.centro8.daw.tif.controller;

import ar.edu.centro8.daw.tif.service.ClienteService;
import ar.edu.centro8.daw.tif.service.ProductoService;
import ar.edu.centro8.daw.tif.service.VentaService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/vista")
@RequiredArgsConstructor
public class VistaController {

    private final ProductoService productoService;
    private final ClienteService clienteService;
    private final VentaService ventaService;

    @GetMapping("/productos")
    public String verProductos(Model model) {
        model.addAttribute("productos", productoService.listarTodos());
        model.addAttribute("totalClientes", clienteService.listarTodos().size());
        model.addAttribute("totalVentas", ventaService.listarTodas().size());
        return "productos-vista";
    }
}