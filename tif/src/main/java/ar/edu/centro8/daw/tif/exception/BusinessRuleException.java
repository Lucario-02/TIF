package ar.edu.centro8.daw.tif.exception;

/**
 * Excepcion lanzada cuando se viola una regla de negocio o de dominio.
 */
public class BusinessRuleException extends RuntimeException {

    public BusinessRuleException(String message) {
        super(message);
    }
}
