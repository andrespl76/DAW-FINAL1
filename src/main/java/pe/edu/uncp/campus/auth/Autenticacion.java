package pe.edu.uncp.campus.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;
import pe.edu.uncp.campus.common.Problema;

@RestController
public class Autenticacion {
    private final Usuarios usuarios;
    private final BCryptPasswordEncoder claves;
    private final JwtEncoder emisor;
    private final String hashSustituto;

    public Autenticacion(Usuarios usuarios, BCryptPasswordEncoder claves, JwtEncoder emisor) {
        this.usuarios = usuarios;
        this.claves = claves;
        this.emisor = emisor;
        this.hashSustituto = claves.encode(java.util.UUID.randomUUID().toString());
    }

    public record Registro(
        @NotBlank @Size(min = 2, max = 90) @Pattern(regexp = "[\\p{L}][\\p{L}\\p{M} .’'-]*", message = "Revisa tu nombre.") String nombre,
        @NotBlank @Size(max = 150) @Email(message = "Revisa tu correo.")
        @Pattern(regexp = "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", message = "Revisa tu correo.") String correo,
        @NotBlank @Size(min = 8, max = 72) String password
    ) {
        public Registro {
            nombre = nombre == null ? "" : nombre.strip().replaceAll("\\s+", " ");
            correo = normalizar(correo);
        }
    }

    public record Acceso(@NotBlank @Size(max = 150) @Email(message = "Revisa tu correo.") String correo,
                         @NotBlank @Size(max = 72) String password) {
        public Acceso { correo = normalizar(correo); }
    }

    public record Perfil(Long id, String nombre, String correo) {
        Perfil(Usuario u) { this(u.getId(), u.getNombre(), u.getCorreo()); }
    }
    public record Sesion(String token, Instant expira, Perfil usuario) {}

    @GetMapping("/config")
    public java.util.Map<String,Boolean> config(@Value("${campus.demo}") boolean demo) {
        return java.util.Map.of("demo", demo);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Perfil registrar(@Valid @RequestBody Registro r) {
        if (r.password().getBytes(StandardCharsets.UTF_8).length > 72)
            throw new Problema(HttpStatus.BAD_REQUEST, "Usa hasta 72 bytes en la contraseña.", "password");
        if (usuarios.existsByCorreo(r.correo()))
            throw new Problema(HttpStatus.CONFLICT, "El correo ya tiene una cuenta.", "correo");
        return new Perfil(usuarios.saveAndFlush(new Usuario(r.nombre(), r.correo(), claves.encode(r.password()))));
    }

    @PostMapping("/login")
    public Sesion ingresar(@Valid @RequestBody Acceso a) {
        Usuario u = usuarios.findByCorreo(a.correo()).orElse(null);
        boolean coincide = a.password().getBytes(StandardCharsets.UTF_8).length <= 72 &&
                claves.matches(a.password(), u == null ? hashSustituto : u.getClaveHash());
        if (u == null || !coincide)
            throw new Problema(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos.");
        Instant ahora = Instant.now().truncatedTo(java.time.temporal.ChronoUnit.SECONDS);
        Instant fin = ahora.plusSeconds(3600);
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .issuer(Seguridad.EMISOR).subject(u.getId().toString())
            .issuedAt(ahora).expiresAt(fin).id(java.util.UUID.randomUUID().toString()).build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = emisor.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new Sesion(token, fin, new Perfil(u));
    }

    private static String normalizar(String correo) {
        return correo == null ? "" : correo.strip().toLowerCase(Locale.ROOT);
    }
}
