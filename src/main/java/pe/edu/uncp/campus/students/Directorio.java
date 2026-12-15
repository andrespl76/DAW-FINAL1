package pe.edu.uncp.campus.students;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.uncp.campus.auth.Usuarios;
import pe.edu.uncp.campus.common.Problema;
import static org.springframework.http.HttpStatus.*;

@Service
@Transactional
public class Directorio {
    private final Estudiantes estudiantes;
    private final Usuarios usuarios;

    public Directorio(Estudiantes estudiantes, Usuarios usuarios) {
        this.estudiantes = estudiantes;
        this.usuarios = usuarios;
    }

    @Transactional(readOnly = true)
    public List<Estudiante> listar(Long cuenta) {
        return estudiantes.findAllByUsuarioIdOrderByIdDesc(cuenta);
    }

    public Estudiante crear(Long cuenta, DatosEstudiante datos) {
        var usuario = usuarios.findById(cuenta)
                .orElseThrow(() -> new Problema(UNAUTHORIZED, "Vuelve a iniciar sesión."));
        validarUnicos(cuenta, datos, 0L);
        return estudiantes.saveAndFlush(new Estudiante(usuario, datos));
    }

    public Estudiante editar(Long cuenta, Long id, DatosEstudiante datos) {
        var estudiante = buscar(cuenta, id);
        validarUnicos(cuenta, datos, id);
        estudiante.actualizar(datos);
        return estudiantes.saveAndFlush(estudiante);
    }

    public void eliminar(Long cuenta, Long id) {
        estudiantes.delete(buscar(cuenta, id));
    }

    private Estudiante buscar(Long cuenta, Long id) {
        return estudiantes.findByIdAndUsuarioId(id, cuenta)
            .orElseThrow(() -> new Problema(NOT_FOUND, "El estudiante no figura en tu directorio."));
    }

    private void validarUnicos(Long cuenta, DatosEstudiante d, Long id) {
        if (estudiantes.existsByUsuarioIdAndCodigoAndIdNot(cuenta, d.codigo(), id))
            throw new Problema(CONFLICT, "Ya registraste este código.", "codigo");
        if (estudiantes.existsByUsuarioIdAndDniAndIdNot(cuenta, d.dni(), id))
            throw new Problema(CONFLICT, "Ya registraste este DNI.", "dni");
        if (estudiantes.existsByUsuarioIdAndCorreoAndIdNot(cuenta, d.correo(), id))
            throw new Problema(CONFLICT, "Ya registraste este correo.", "correo");
    }
}
