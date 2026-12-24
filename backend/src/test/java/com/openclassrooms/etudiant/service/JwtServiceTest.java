package com.openclassrooms.etudiant.service;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import static org.assertj.core.api.Assertions.assertThat;

// Unit tests for JwtService. Spring creates only JwtService and fills in its two settings
// from the test values below (instead of application.yml). Test-only secret, never the real JWT_SECRET.
@ExtendWith(SpringExtension.class)
@ContextConfiguration(classes = JwtService.class)
@TestPropertySource(properties = {
        "jwt.secret=dGVzdC1zZWNyZXQtZm9yLXVuaXQtdGVzdHMtb25seS0xMjM0NTY3ODkw",
        "jwt.expiration-ms=3600000"
})
public class JwtServiceTest {

    @Autowired
    private JwtService jwtService;

    @Test
    public void test_generated_token_contains_username() {
        // GIVEN
        UserDetails user = User.withUsername("john_doe").password("password").build();

        // WHEN: the token is created, then read back
        String token = jwtService.generateToken(user);

        // THEN
        assertThat(jwtService.extractUsername(token)).isEqualTo("john_doe");
    }

    @Test
    public void test_invalid_token_throws_JwtException() {
        // THEN: error case, a random text is not accepted as a token
        Assertions.assertThrows(JwtException.class,
                () -> jwtService.extractUsername("not-a-real-token"));
    }
}
