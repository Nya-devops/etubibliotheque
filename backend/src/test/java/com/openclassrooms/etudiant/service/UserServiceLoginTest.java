package com.openclassrooms.etudiant.service;

import com.openclassrooms.etudiant.entities.User;
import com.openclassrooms.etudiant.repository.UserRepository;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

// Unit tests for UserService.login, built like the provided UserServiceTest (which only covers register).
// The repository, the password encoder and JwtService are mocks.
@ExtendWith(SpringExtension.class)
public class UserServiceLoginTest {
    private static final String LOGIN = "john_doe";
    private static final String PASSWORD = "password";
    private static final String HASHED_PASSWORD = "HASHED_PASSWORD";

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtService jwtService;
    @InjectMocks
    private UserService userService;

    @Test
    public void test_login_returns_token() {
        // GIVEN: the user exists, the password matches, and JwtService returns a fake token
        User user = new User();
        user.setLogin(LOGIN);
        user.setPassword(HASHED_PASSWORD);
        when(userRepository.findByLogin(LOGIN)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches(PASSWORD, HASHED_PASSWORD)).thenReturn(true);
        when(jwtService.generateToken(any())).thenReturn("fake-token-0123");

        // WHEN
        String token = userService.login(LOGIN, PASSWORD);

        // THEN
        assertThat(token).isEqualTo("fake-token-0123");
    }

    @Test
    public void test_login_unknown_user_throws_BadCredentialsException() {
        // GIVEN: error case, no user has this login
        when(userRepository.findByLogin(LOGIN)).thenReturn(Optional.empty());

        // THEN
        Assertions.assertThrows(BadCredentialsException.class,
                () -> userService.login(LOGIN, PASSWORD));
    }

    @Test
    public void test_login_wrong_password_throws_BadCredentialsException() {
        // GIVEN: error case, the user exists but the password does not match
        User user = new User();
        user.setLogin(LOGIN);
        user.setPassword(HASHED_PASSWORD);
        when(userRepository.findByLogin(LOGIN)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", HASHED_PASSWORD)).thenReturn(false);

        // THEN
        Assertions.assertThrows(BadCredentialsException.class,
                () -> userService.login(LOGIN, "wrong-password"));
    }
}
