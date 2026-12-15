package pe.edu.uncp.campus.students;

import jakarta.validation.constraints.*;
import java.util.Locale;

public record DatosEstudiante(
    @NotBlank @Pattern(regexp = "[A-Z0-9][A-Z0-9-]{3,19}", message = "Usa de 4 a 20 letras, números o guiones.") String codigo,
    @NotBlank @Pattern(regexp = "[0-9]{8}", message = "El DNI debe tener 8 dígitos.") String dni,
    @NotBlank @Size(min = 2, max = 80) @Pattern(regexp = PERSONA, message = "Revisa los nombres.") String nombres,
    @NotBlank @Size(min = 2, max = 90) @Pattern(regexp = PERSONA, message = "Revisa los apellidos.") String apellidos,
    @NotBlank @Email(message = "Ingresa un correo válido.") @Size(max = 150)
    @Pattern(regexp = "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", message = "Revisa el dominio del correo.") String correo,
    @NotBlank @Size(min = 3, max = 100) @Pattern(regexp = "[\\p{L}][\\p{L}\\p{M}0-9 .,&'()/-]*", message = "Revisa la carrera profesional.") String carreraProfesional
) {
    private static final String PERSONA = "[\\p{L}][\\p{L}\\p{M} .’'-]*";

    public DatosEstudiante {
        codigo = limpiar(codigo).toUpperCase(Locale.ROOT);
        dni = limpiar(dni);
        nombres = limpiar(nombres);
        apellidos = limpiar(apellidos);
        correo = limpiar(correo).toLowerCase(Locale.ROOT);
        carreraProfesional = limpiar(carreraProfesional);
    }

    private static String limpiar(String s) {
        return s == null ? "" : s.strip().replaceAll("\\s+", " ");
    }
}
