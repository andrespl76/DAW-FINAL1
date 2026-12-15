package pe.edu.uncp.campus;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import pe.edu.uncp.campus.auth.*;
import pe.edu.uncp.campus.students.Ejemplos;

@Configuration
@Profile("demo")
class Demo {
    @Bean
    ApplicationRunner preparar(Usuarios usuarios, BCryptPasswordEncoder claves, Ejemplos ejemplos) {
        return args -> {
            Usuario u = usuarios.saveAndFlush(new Usuario("Alex Rivera", "demo@example.org",
                    claves.encode("campus-demo")));
            ejemplos.cargar(u.getId());
        };
    }
}
