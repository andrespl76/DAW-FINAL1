package pe.edu.uncp.campus.common;

import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class Errores {
    public record Detalle(String mensaje, Map<String,String> errores) {}

    @ExceptionHandler(Problema.class)
    ResponseEntity<Detalle> error(Problema e) {
        return ResponseEntity.status(e.estado).body(new Detalle(e.getMessage(),
            e.campo.isBlank() ? Map.of() : Map.of(e.campo, e.getMessage())));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Detalle validacion(MethodArgumentNotValidException e) {
        Map<String,String> campos = new TreeMap<>();
        for (var error : e.getBindingResult().getFieldErrors()) {
            String mensaje = switch (Objects.toString(error.getCode(), "")) {
                case "NotBlank", "NotNull" -> "Este campo es obligatorio.";
                case "Size" -> "Revisa la longitud de este campo.";
                default -> error.getDefaultMessage();
            };
            campos.putIfAbsent(error.getField(), mensaje);
        }
        return new Detalle("Revisa los campos indicados.", campos);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Detalle formato() {
        return new Detalle("El formato de la solicitud es incorrecto.", Map.of());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Detalle duplicado() {
        return new Detalle("Ya existe un registro con esos datos. Actualiza el listado.", Map.of());
    }
}
