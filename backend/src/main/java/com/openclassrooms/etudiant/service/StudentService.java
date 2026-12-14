package com.openclassrooms.etudiant.service;

import com.openclassrooms.etudiant.dto.StudentRequestDTO;
import com.openclassrooms.etudiant.dto.StudentResponseDTO;
import com.openclassrooms.etudiant.entities.Student;
import com.openclassrooms.etudiant.mapper.StudentDtoMapper;
import com.openclassrooms.etudiant.repository.StudentRepository;

import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;            // all or nothing for database
import lombok.RequiredArgsConstructor;               // hands over necessary tools (lombok)
import lombok.extern.slf4j.Slf4j;                    // provides ready-made logs

import org.springframework.stereotype.Service;      // notifies that theres a service (spring)

import java.util.List;


@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class StudentService {
    private final StudentRepository studentRepository;
    private final StudentDtoMapper studentDtoMapper;
   
    // C - CREATE: ticket -> Student -> save -> ticket
    public StudentResponseDTO createStudent(StudentRequestDTO request) {
        log.info("Creating a new student");
        Student saved = studentRepository.save(studentDtoMapper.toEntity(request));
        return studentDtoMapper.toResponseDTO(saved);
    }

    // R - READ ALL: get everyone -> tickets
    public List<StudentResponseDTO> getAllStudents() {
        log.info("Fetching all students");
        return studentDtoMapper.toResponseDTOList(studentRepository.findAll());
    }

    // R - READ ONE: find by id -> ticket
    public StudentResponseDTO getStudentById(Long id) {
        log.info("Fetching student {}", id);
        return studentDtoMapper.toResponseDTO(findStudent(id));
    }

    // U - UPDATE: find by id -> copy new info -> save -> ticket
    public StudentResponseDTO updateStudent(Long id, StudentRequestDTO request) {
        log.info("Updating student {}", id);
        Student student = findStudent(id);
        student.setFirstName(request.getFirstName());
        student.setLastName(request.getLastName());
        student.setEmail(request.getEmail());
        return studentDtoMapper.toResponseDTO(studentRepository.save(student));
    }

    // D - DELETE: remove by id
    public void deleteStudent(Long id) {
        log.info("Deleting student {}", id);
        studentRepository.deleteById(id);
    }

    // Finds a student by id. If no student has that id, stop with a "not found" error.
    private Student findStudent(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Student " + id + " not found"));
    }
}
