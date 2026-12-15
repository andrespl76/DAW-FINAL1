package pe.edu.uncp.campus.common;

import org.springframework.http.HttpStatus;

public class Problema extends RuntimeException {
    final HttpStatus estado;
    final String campo;

    public Problema(HttpStatus estado, String mensaje) {
        this(estado, mensaje, "");
    }

    public Problema(HttpStatus estado, String mensaje, String campo) {
        super(mensaje);
        this.estado = estado;
        this.campo = campo;
    }
}
