package com.openclassrooms.etudiant.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class StudentResponseDTO {
    private Long id;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String firstName;
    private String lastName;
    private String email;

}