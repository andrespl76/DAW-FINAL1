package pe.edu.uncp.campus;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.uncp.campus.auth.Usuarios;
import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("demo")
@Transactional
class CampusIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JwtEncoder emisor;
    @Autowired Usuarios usuarios;
    final String tipo = "application/json";
    final String registro = """
        {"codigo":"2022200422e","dni":"01234567","nombres":"Inés","apellidos":"Núñez",
         "correo":"ines@example.org","carreraProfesional":"Ingeniería de Sistemas"}
        """;

    String sesion(String nombre) throws Exception {
        String correo = nombre.toLowerCase(Locale.ROOT) + "@example.org";
        var datos = new HashMap<String,String>();
        datos.put("nombre", nombre);
        datos.put("correo", correo);
        datos.put("password", "ejemplo-1234");
        mvc.perform(post("/register").contentType(tipo).content(json.writeValueAsString(datos)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.claveHash").doesNotExist())
            .andExpect(jsonPath("$.password").doesNotExist());
        var hash = usuarios.findByCorreo(correo).orElseThrow().getClaveHash();
        assertTrue(hash.startsWith("$2"));
        assertNotEquals(datos.get("password"), hash);
        datos.remove("nombre");
        var r = mvc.perform(post("/login").contentType(tipo).content(json.writeValueAsString(datos)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.token").isString())
            .andExpect(jsonPath("$.usuario.correo").value(correo)).andReturn();
        String jwt = json.readTree(r.getResponse().getContentAsByteArray()).get("token").asText();
        assertEquals(3, jwt.split("\\.").length);
        return "Bearer " + jwt;
    }

    long crear(String token) throws Exception {
        var r = mvc.perform(post("/students").header("Authorization",token).contentType(tipo).content(registro))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.dni").value("01234567"))
            .andExpect(jsonPath("$.codigo").value("2022200422E"))
            .andExpect(jsonPath("$.usuario").doesNotExist()).andReturn();
        return json.readTree(r.getResponse().getContentAsByteArray()).get("id").asLong();
    }

    @Test void protegeLasCuatroOperacionesSinToken() throws Exception {
        for (var req : List.of(get("/students"), post("/students"), put("/students/1"), delete("/students/1"))) {
            mvc.perform(req).andExpect(status().isUnauthorized());
        }
    }

    @Test void rechazaFirmaAlteradaYTokenVencido() throws Exception {
        String token = sesion("Rosa");
        int pos = token.lastIndexOf('.') + 1;
        String alterado = token.substring(0, pos) + (token.charAt(pos)=='A' ? "B" : "A") + token.substring(pos+1);
        mvc.perform(get("/students").header("Authorization",alterado)).andExpect(status().isUnauthorized());
        var anterior = Instant.now().minusSeconds(600);
        var claims = JwtClaimsSet.builder().subject("1").issuer("campus-uncp")
            .issuedAt(anterior).expiresAt(anterior.plusSeconds(60)).build();
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        var vencido = emisor.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        mvc.perform(get("/students").header("Authorization","Bearer "+vencido)).andExpect(status().isUnauthorized());
    }

    @Test void rechazaClavesIncorrectasYCorreoRepetido() throws Exception {
        sesion("Raul");
        mvc.perform(post("/login").contentType(tipo).content("""
            {"correo":"raul@example.org","password":"incorrecta"}
            """)).andExpect(status().isUnauthorized());
        mvc.perform(post("/register").contentType(tipo).content("""
            {"nombre":"Raul","correo":"RAUL@example.org","password":"mi-clave-de-prueba"}
            """)).andExpect(status().isConflict()).andExpect(jsonPath("$.errores.correo").exists());
    }

    @Test void creaListaActualizaYElimina() throws Exception {
        String token = sesion("Marta");
        String url = "/students/" + crear(token);
        mvc.perform(get("/students").header("Authorization",token))
            .andExpect(status().isOk()).andExpect(jsonPath("$",hasSize(1)))
            .andExpect(jsonPath("$[0].apellidos").value("Núñez"));
        mvc.perform(put(url).header("Authorization",token).contentType(tipo).content(registro.replace("Inés","María")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.nombres").value("María"));
        mvc.perform(delete(url).header("Authorization",token)).andExpect(status().isNoContent());
        mvc.perform(delete(url).header("Authorization",token)).andExpect(status().isNotFound());
        mvc.perform(get("/students").header("Authorization", token)).andExpect(jsonPath("$",hasSize(0)));
    }

    @Test void validaLosTresCamposUnicosYElDni() throws Exception {
        String token = sesion("Jose");
        crear(token);
        String otro = registro.replace("0422","0466");
        for (var par : Map.of("codigo",registro,"dni",otro,"correo",otro.replace("01234567","01234568")).entrySet()) {
            mvc.perform(post("/students").header("Authorization",token).contentType(tipo).content(par.getValue()))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.errores."+par.getKey()).exists());
        }
        mvc.perform(post("/students").header("Authorization",token).contentType(tipo).content(registro.replace("01234567","123A")))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errores.dni").exists());
    }

    @Test void aplicaAislamientoPorCuenta() throws Exception {
        String propia = sesion("Pilar");
        String url = "/students/" + crear(propia);
        String otra = sesion("Ivan");
        mvc.perform(get("/students").header("Authorization",otra)).andExpect(jsonPath("$",hasSize(0)));
        mvc.perform(put(url).header("Authorization",otra).contentType(tipo).content(registro)).andExpect(status().isNotFound());
        mvc.perform(delete(url).header("Authorization",otra)).andExpect(status().isNotFound());
        crear(otra);
    }
}
