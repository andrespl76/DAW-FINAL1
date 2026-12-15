package pe.edu.uncp.campus.students;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface Estudiantes extends JpaRepository<Estudiante, Long> {
    List<Estudiante> findAllByUsuarioIdOrderByIdDesc(Long usuarioId);
    Optional<Estudiante> findByIdAndUsuarioId(Long id, Long usuarioId);
    boolean existsByUsuarioIdAndCodigoAndIdNot(Long usuarioId, String codigo, Long excluido);
    boolean existsByUsuarioIdAndDniAndIdNot(Long usuarioId, String dni, Long excluido);
    boolean existsByUsuarioIdAndCorreoAndIdNot(Long usuarioId, String correo, Long excluido);
}
