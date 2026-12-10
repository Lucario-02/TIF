package ar.edu.centro8.daw.tif.repository;

import ar.edu.centro8.daw.tif.model.Venta;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repositorio JPA para la entidad Venta.
 */
@Repository
public interface VentaRepository extends JpaRepository<Venta, Long> {

    @Override
    @EntityGraph(attributePaths = {"cliente", "producto"})
    List<Venta> findAll();

    @Override
    @EntityGraph(attributePaths = {"cliente", "producto"})
    Optional<Venta> findById(Long id);
}
