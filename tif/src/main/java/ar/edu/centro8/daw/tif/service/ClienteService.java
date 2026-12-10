package ar.edu.centro8.daw.tif.service;

import ar.edu.centro8.daw.tif.dto.ClienteRequestDTO;
import ar.edu.centro8.daw.tif.dto.ClienteResponseDTO;
import ar.edu.centro8.daw.tif.exception.ResourceNotFoundException;
import ar.edu.centro8.daw.tif.model.Cliente;
import ar.edu.centro8.daw.tif.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Servicio CRUD para la gestion de clientes.
 */
@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository clienteRepository;

    @Transactional(readOnly = true)
    public List<ClienteResponseDTO> listarTodos() {
        return clienteRepository.findAll().stream()
                .map(ClienteResponseDTO::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public ClienteResponseDTO obtenerPorId(Long id) {
        return ClienteResponseDTO.fromEntity(buscarEntidadPorId(id));
    }

    @Transactional
    public ClienteResponseDTO crear(ClienteRequestDTO dto) {
        Cliente cliente = Cliente.builder()
                .nombre(dto.getNombre().trim())
                .apellido(dto.getApellido().trim())
                .dni(dto.getDni().trim())
                .email(dto.getEmail().trim())
                .telefono(dto.getTelefono())
                .build();
        return ClienteResponseDTO.fromEntity(clienteRepository.save(cliente));
    }

    @Transactional
    public ClienteResponseDTO actualizar(Long id, ClienteRequestDTO dto) {
        Cliente cliente = buscarEntidadPorId(id);
        cliente.setNombre(dto.getNombre().trim());
        cliente.setApellido(dto.getApellido().trim());
        cliente.setDni(dto.getDni().trim());
        cliente.setEmail(dto.getEmail().trim());
        cliente.setTelefono(dto.getTelefono());
        return ClienteResponseDTO.fromEntity(clienteRepository.save(cliente));
    }

    @Transactional
    public void eliminar(Long id) {
        Cliente cliente = buscarEntidadPorId(id);
        clienteRepository.delete(cliente);
    }

    @Transactional(readOnly = true)
    public Cliente buscarEntidadPorId(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado con id: " + id));
    }
}
