package pe.edu.uncp.campus.auth;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import jakarta.servlet.DispatcherType;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.security.SecureRandom;
import java.time.Duration;
import java.nio.charset.StandardCharsets;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.*;

@Configuration
public class Seguridad {
    static final String EMISOR = "campus-uncp";

    @Bean
    BCryptPasswordEncoder claves() { return new BCryptPasswordEncoder(11); }

    @Bean
    SecretKey firma(@Value("${campus.jwt-secret}") String secreto) {
        // Sin una variable configurada, los tokens caducan también al reiniciar.
        byte[] bytes;
        if (secreto.isBlank()) {
            bytes = new byte[32];
            new SecureRandom().nextBytes(bytes);
        } else {
            bytes = secreto.getBytes(StandardCharsets.UTF_8);
            if (bytes.length < 32) throw new IllegalArgumentException("JWT_SECRET requiere al menos 32 bytes.");
        }
        return new SecretKeySpec(bytes, "HmacSHA256");
    }

    @Bean
    JwtEncoder emisor(SecretKey firma) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(firma));
    }

    @Bean
    JwtDecoder verificador(SecretKey firma) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(firma)
                .macAlgorithm(MacAlgorithm.HS256).build();
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
            new JwtTimestampValidator(Duration.ZERO),
            new JwtIssuerValidator(EMISOR),
            new JwtClaimValidator<String>("sub", s -> s != null && s.matches("[1-9][0-9]{0,17}")),
            new JwtClaimValidator<java.time.Instant>("exp", java.util.Objects::nonNull)
        ));
        return decoder;
    }

    @Bean
    SecurityFilterChain acceso(HttpSecurity http, JwtDecoder verificador) throws Exception {
        // Los recursos privados usan exclusivamente Authorization: Bearer, sin cookies de sesión.
        var sinSesion = (org.springframework.security.web.AuthenticationEntryPoint)
                (req, res, ex) -> rechazar(res);
        return http
            .csrf(c -> c.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .dispatcherTypeMatchers(DispatcherType.ERROR, DispatcherType.FORWARD).permitAll()
                .requestMatchers(HttpMethod.POST, "/login", "/register").permitAll()
                .requestMatchers(HttpMethod.GET, "/", "/index.html", "/campus.svg", "/config", "/assets/**").permitAll()
                .anyRequest().authenticated())
            .exceptionHandling(e -> e.authenticationEntryPoint(sinSesion))
            .oauth2ResourceServer(o -> o.jwt(j -> j.decoder(verificador)).authenticationEntryPoint(sinSesion))
            .headers(h -> h.contentSecurityPolicy(c -> c.policyDirectives(
                "default-src 'self'; script-src 'self'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'")))
            .build();
    }

    private static void rechazar(HttpServletResponse res) throws IOException {
        res.setStatus(401);
        res.setHeader("WWW-Authenticate", "Bearer");
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"mensaje\":\"Inicia sesión para continuar.\"}");
    }
}
