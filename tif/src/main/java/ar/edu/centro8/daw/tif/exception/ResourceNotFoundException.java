package ar.edu.centro8.daw.tif.exception;

/**
 * Excepcion lanzada cuando no se encuentra un recurso solicitado por su identificador.
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
