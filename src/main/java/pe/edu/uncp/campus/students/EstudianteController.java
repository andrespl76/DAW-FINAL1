package pe.edu.uncp.campus.students;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/students")
public class EstudianteController {
    private final Directorio directorio;

    private final Ejemplos ejemplos;

    public EstudianteController(Directorio directorio, Ejemplos ejemplos) {
        this.directorio = directorio;
        this.ejemplos = ejemplos;
    }

    @PostMapping("/examples")
    @ResponseStatus(HttpStatus.CREATED)
    public List<Estudiante> ejemplos(@AuthenticationPrincipal Jwt jwt) {
        return ejemplos.cargar(Long.valueOf(jwt.getSubject()));
    }

    @GetMapping
    public List<Estudiante> listar(@AuthenticationPrincipal Jwt jwt) {
        return directorio.listar(Long.valueOf(jwt.getSubject()));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Estudiante crear(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody DatosEstudiante datos) {
        return directorio.crear(Long.valueOf(jwt.getSubject()), datos);
    }

    @PutMapping("/{id}")
    public Estudiante editar(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
                             @Valid @RequestBody DatosEstudiante datos) {
        return directorio.editar(Long.valueOf(jwt.getSubject()), id, datos);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        directorio.eliminar(Long.valueOf(jwt.getSubject()), id);
    }
}
