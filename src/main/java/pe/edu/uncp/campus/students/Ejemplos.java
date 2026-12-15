package pe.edu.uncp.campus.students;

import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.uncp.campus.auth.Usuarios;
import pe.edu.uncp.campus.common.Problema;

@Service
public class Ejemplos {
    private final Estudiantes estudiantes;
    private final Usuarios usuarios;

    public Ejemplos(Estudiantes estudiantes, Usuarios usuarios) {
        this.estudiantes = estudiantes;
        this.usuarios = usuarios;
    }

    // Datos ficticios para practicar. No se mezclan con registros existentes.
    @Transactional
    public List<Estudiante> cargar(Long cuenta) {
        if (!estudiantes.findAllByUsuarioIdOrderByIdDesc(cuenta).isEmpty())
            throw new Problema(HttpStatus.CONFLICT, "Los ejemplos solo se cargan en un directorio vacío.");
        var usuario = usuarios.findById(cuenta)
            .orElseThrow(() -> new Problema(HttpStatus.UNAUTHORIZED, "Vuelve a iniciar sesión."));
        String[] carreras = {"Ingeniería de Sistemas", "Arquitectura", "Ingeniería Civil",
                "Administración", "Medicina Humana", "Contabilidad", "Enfermería"};
        String[][] personas = {
            {"Valeria", "Quispe Flores", "vquispe", "0"}, {"Diego", "Rojas Salazar", "drojas", "1"},
            {"Camila", "Torres Huamán", "ctorres", "2"}, {"Sebastián", "Vega Campos", "svega", "3"},
            {"Lucía", "Mendoza Ruiz", "lmendoza", "4"}, {"Gabriel", "Pérez Soto", "gperez", "0"},
            {"Andrea", "Ríos López", "arios", "5"}, {"Mateo", "García León", "mgarcia", "0"},
            {"Estefanía", "Poma Castillo", "epoma", "6"}, {"Renato", "Fernández Cruz", "rfernandez", "1"},
            {"Daniela", "Núñez Díaz", "dnunez", "2"}, {"Alejandro", "Soto Martínez", "asoto", "3"},
            {"Milagros", "Yupanqui Pino", "myupanqui", "6"}, {"Luis", "Aguirre Ramos", "laguirre", "0"},
            {"Claudia", "Rojas Córdova", "crojas", "2"}, {"Iván", "Huamán Peña", "ihuaman", "5"},
            {"Roxana", "Jiménez Gil", "rjimenez", "4"}, {"Fernando", "Cruz Salas", "fcruz", "0"}
        };
        for (int i = personas.length - 1; i >= 0; --i) {
            String[] p = personas[i];
            String codigo = (2022 + i % 4) + "20" + (1032 + i * 17) + (char)('A' + i % 6);
            var datos = new DatosEstudiante(codigo, String.valueOf(70030194 + 9613 * i), p[0], p[1],
                                           p[2] + "@example.org", carreras[Integer.parseInt(p[3])]);
            estudiantes.save(new Estudiante(usuario, datos));
        }
        return estudiantes.findAllByUsuarioIdOrderByIdDesc(cuenta);
    }
}
