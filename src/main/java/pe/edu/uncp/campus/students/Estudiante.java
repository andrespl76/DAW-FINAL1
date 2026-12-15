package pe.edu.uncp.campus.students;

import jakarta.persistence.*;
import pe.edu.uncp.campus.auth.Usuario;

@Entity
@Table(name = "estudiantes", uniqueConstraints = {
    @UniqueConstraint(name = "uk_cuenta_codigo", columnNames = {"usuario_id", "codigo"}),
    @UniqueConstraint(name = "uk_cuenta_dni", columnNames = {"usuario_id", "dni"}),
    @UniqueConstraint(name = "uk_cuenta_correo", columnNames = {"usuario_id", "correo"})
})
public class Estudiante {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false, updatable = false)
    private Usuario usuario;

    @Column(nullable = false, length = 20) private String codigo;
    @Column(nullable = false, length = 8) private String dni;
    @Column(nullable = false, length = 80) private String nombres;
    @Column(nullable = false, length = 90) private String apellidos;
    @Column(nullable = false, length = 150) private String correo;
    @Column(name = "carrera_profesional", nullable = false, length = 100)
    private String carreraProfesional;

    protected Estudiante() {}

    public Estudiante(Usuario usuario, DatosEstudiante datos) {
        this.usuario = usuario;
        actualizar(datos);
    }

    public void actualizar(DatosEstudiante datos) {
        codigo = datos.codigo();
        dni = datos.dni();
        nombres = datos.nombres();
        apellidos = datos.apellidos();
        correo = datos.correo();
        carreraProfesional = datos.carreraProfesional();
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public String getDni() { return dni; }
    public String getNombres() { return nombres; }
    public String getApellidos() { return apellidos; }
    public String getCorreo() { return correo; }
    public String getCarreraProfesional() { return carreraProfesional; }
}
