package com.openclassrooms.etudiant.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.openclassrooms.etudiant.dto.StudentRequestDTO;
import com.openclassrooms.etudiant.entities.Student;
import com.openclassrooms.etudiant.entities.User;
import com.openclassrooms.etudiant.repository.StudentRepository;
import com.openclassrooms.etudiant.repository.UserRepository;
import com.openclassrooms.etudiant.service.UserService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.test.web.servlet.result.MockMvcResultMatchers;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;

// Integration tests for StudentController, built like the provided UserControllerTest:
// real HTTP requests (MockMvc) go through the controller, the service and a real MySQL in Docker.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
@Testcontainers
public class StudentControllerTest {

    private static final String URL = "/api/students";
    private static final String FIRST_NAME = "JOHNNY";
    private static final String LAST_NAME = "BRAVO";
    private static final String EMAIL = "johnny.bravo@example.com";

    @Container
    static MySQLContainer mySQLContainer = new MySQLContainer("mysql:8.4");

    @Autowired
    private UserService userService;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private StudentRepository studentRepository;
    @Autowired
    private ObjectMapper objectMapper;
    @Autowired
    private MockMvc mockMvc;

    // "Bearer <token>" sent with each request, as in Postman.
    private String token;

    @DynamicPropertySource
    static void configureTestProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> mySQLContainer.getJdbcUrl());
        registry.add("spring.datasource.username", () -> mySQLContainer.getUsername());
        registry.add("spring.datasource.password", () -> mySQLContainer.getPassword());
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "create");
        // Test-only secret, so the test does not depend on the JWT_SECRET environment variable.
        registry.add("jwt.secret", () -> "dGVzdC1zZWNyZXQtZm9yLXVuaXQtdGVzdHMtb25seS0xMjM0NTY3ODkw");
    }

    @BeforeEach
    public void beforeEach() {
        // Student routes need a token: registers a staff user and logs in.
        User user = new User();
        user.setFirstName("John");
        user.setLastName("Doe");
        user.setLogin("john_doe");
        user.setPassword("password");
        userService.register(user);
        token = "Bearer " + userService.login("john_doe", "password");
    }

    @AfterEach
    public void afterEach() {
        studentRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    public void createStudentSuccessful() throws Exception {
        // GIVEN
        StudentRequestDTO studentRequestDTO = new StudentRequestDTO();
        studentRequestDTO.setFirstName(FIRST_NAME);
        studentRequestDTO.setLastName(LAST_NAME);
        studentRequestDTO.setEmail(EMAIL);

        // WHEN
        mockMvc.perform(MockMvcRequestBuilders.post(URL)
                        .header("Authorization", token)
                        .content(objectMapper.writeValueAsString(studentRequestDTO))
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(MockMvcResultMatchers.status().isCreated());
    }

    @Test
    public void createStudentWithoutRequiredData() throws Exception {
        // GIVEN: error case, empty body
        StudentRequestDTO studentRequestDTO = new StudentRequestDTO();

        // WHEN
        mockMvc.perform(MockMvcRequestBuilders.post(URL)
                        .header("Authorization", token)
                        .content(objectMapper.writeValueAsString(studentRequestDTO))
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(MockMvcResultMatchers.status().isBadRequest());
    }

    @Test
    public void getAllStudentsSuccessful() throws Exception {
        // GIVEN
        studentRepository.save(new Student(null, FIRST_NAME, LAST_NAME, EMAIL, null, null));

        // WHEN
        mockMvc.perform(MockMvcRequestBuilders.get(URL)
                        .header("Authorization", token))
                .andDo(print())
                .andExpect(MockMvcResultMatchers.status().isOk());
    }

    @Test
    public void getStudentByIdSuccessful() throws Exception {
        // GIVEN
        Student student = studentRepository.save(new Student(null, FIRST_NAME, LAST_NAME, EMAIL, null, null));

        // WHEN
        mockMvc.perform(MockMvcRequestBuilders.get(URL + "/" + student.getId())
                        .header("Authorization", token))
                .andDo(print())
                .andExpect(MockMvcResultMatchers.status().isOk());
    }

    @Test
    public void updateStudentSuccessful() throws Exception {
        // GIVEN: JOHNNY BRAVO exists and is updated to SOPHIE CLARKE
        Student student = studentRepository.save(new Student(null, FIRST_NAME, LAST_NAME, EMAIL, null, null));
        StudentRequestDTO studentRequestDTO = new StudentRequestDTO();
        studentRequestDTO.setFirstName("SOPHIE");
        studentRequestDTO.setLastName("CLARKE");
        studentRequestDTO.setEmail("sophie.clarke@example.com");

        // WHEN
        mockMvc.perform(MockMvcRequestBuilders.put(URL + "/" + student.getId())
                        .header("Authorization", token)
                        .content(objectMapper.writeValueAsString(studentRequestDTO))
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(MockMvcResultMatchers.status().isOk());
    }

    @Test
    public void deleteStudentSuccessful() throws Exception {
        // GIVEN
        Student student = studentRepository.save(new Student(null, FIRST_NAME, LAST_NAME, EMAIL, null, null));

        // WHEN
        mockMvc.perform(MockMvcRequestBuilders.delete(URL + "/" + student.getId())
                        .header("Authorization", token))
                .andDo(print())
                .andExpect(MockMvcResultMatchers.status().isNoContent());

        // THEN: the student is no longer in the database
        assertThat(studentRepository.findById(student.getId())).isEmpty();
    }

    @Test
    public void getStudentsWithoutToken() throws Exception {
        // Security check: student routes are refused without a token
        mockMvc.perform(MockMvcRequestBuilders.get(URL))
                .andDo(print())
                .andExpect(MockMvcResultMatchers.status().isUnauthorized());
    }
}
