package com.openclassrooms.etudiant.service;

import com.openclassrooms.etudiant.dto.StudentRequestDTO;
import com.openclassrooms.etudiant.dto.StudentResponseDTO;
import com.openclassrooms.etudiant.entities.Student;
import com.openclassrooms.etudiant.mapper.StudentDtoMapper;
import com.openclassrooms.etudiant.repository.StudentRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Unit tests for StudentService, built like the provided UserServiceTest.
// The repository and the mapper are mocks: no database is used.
@ExtendWith(SpringExtension.class)
public class StudentServiceTest {
    private static final Long ID = 1L;
    private static final String FIRST_NAME = "JOHNNY";
    private static final String LAST_NAME = "BRAVO";
    private static final String EMAIL = "johnny.bravo@example.com";

    @Mock
    private StudentRepository studentRepository;
    @Mock
    private StudentDtoMapper studentDtoMapper;
    @InjectMocks
    private StudentService studentService;

    @Test
    public void test_create_student() {
        // GIVEN
        StudentRequestDTO request = new StudentRequestDTO();
        request.setFirstName(FIRST_NAME);
        request.setLastName(LAST_NAME);
        request.setEmail(EMAIL);
        Student student = new Student();
        StudentResponseDTO response = new StudentResponseDTO();
        response.setId(ID);
        response.setFirstName(FIRST_NAME);
        when(studentDtoMapper.toEntity(request)).thenReturn(student);
        when(studentRepository.save(student)).thenReturn(student);
        when(studentDtoMapper.toResponseDTO(student)).thenReturn(response);

        // WHEN
        StudentResponseDTO result = studentService.createStudent(request);

        // THEN
        assertThat(result.getId()).isEqualTo(ID);
        assertThat(result.getFirstName()).isEqualTo(FIRST_NAME);
        verify(studentRepository).save(student);
    }

    @Test
    public void test_get_all_students() {
        // GIVEN
        List<Student> students = List.of(new Student(), new Student());
        List<StudentResponseDTO> responses = List.of(new StudentResponseDTO(), new StudentResponseDTO());
        when(studentRepository.findAll()).thenReturn(students);
        when(studentDtoMapper.toResponseDTOList(students)).thenReturn(responses);

        // WHEN
        List<StudentResponseDTO> result = studentService.getAllStudents();

        // THEN
        assertThat(result).hasSize(2);
    }

    @Test
    public void test_get_student_by_id() {
        // GIVEN
        Student student = new Student();
        student.setId(ID);
        StudentResponseDTO response = new StudentResponseDTO();
        response.setId(ID);
        when(studentRepository.findById(ID)).thenReturn(Optional.of(student));
        when(studentDtoMapper.toResponseDTO(student)).thenReturn(response);

        // WHEN
        StudentResponseDTO result = studentService.getStudentById(ID);

        // THEN
        assertThat(result.getId()).isEqualTo(ID);
    }

    @Test
    public void test_update_student() {
        // GIVEN: JOHNNY BRAVO exists and is updated to SOPHIE CLARKE
        Student student = new Student();
        student.setId(ID);
        student.setFirstName(FIRST_NAME);
        student.setLastName(LAST_NAME);
        student.setEmail(EMAIL);
        StudentRequestDTO request = new StudentRequestDTO();
        request.setFirstName("SOPHIE");
        request.setLastName("CLARKE");
        request.setEmail("sophie.clarke@example.com");
        when(studentRepository.findById(ID)).thenReturn(Optional.of(student));
        when(studentRepository.save(student)).thenReturn(student);

        // WHEN
        studentService.updateStudent(ID, request);

        // THEN: the student given to save contains the new data
        assertThat(student.getFirstName()).isEqualTo("SOPHIE");
        assertThat(student.getLastName()).isEqualTo("CLARKE");
        assertThat(student.getEmail()).isEqualTo("sophie.clarke@example.com");
        verify(studentRepository).save(student);
    }

    @Test
    public void test_delete_student() {
        // WHEN
        studentService.deleteStudent(ID);

        // THEN
        verify(studentRepository).deleteById(ID);
    }

    @Test
    public void test_get_unknown_student_throws_EntityNotFoundException() {
        // GIVEN: error case, the repository finds nothing
        when(studentRepository.findById(any())).thenReturn(Optional.empty());

        // THEN
        Assertions.assertThrows(EntityNotFoundException.class,
                () -> studentService.getStudentById(5L));
    }
}
