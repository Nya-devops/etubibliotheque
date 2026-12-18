import { Component, inject, OnInit } from '@angular/core';
import { StudentService } from '../../core/service/student.service';
import { Student } from '../../core/models/Student';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-student-list',
  imports: [RouterLink],
  templateUrl: './student-list.component.html',
  styleUrl: './student-list.component.css'
})
export class StudentListComponent implements OnInit {
  // "messenger" that talks to the backend
  private studentService = inject(StudentService);

  // List the HTML page displays
  students: Student[] = [];

  // Error Message shown
  errorMessage = '';

  // Runs once automatically on initialization.
  ngOnInit() {
    this.loadStudents();
  }

  // Request backend for all students in list format.
  loadStudents() {
    this.studentService.getAllStudents().subscribe({
      next: (students) => this.students = students,
      error: () => this.errorMessage = 'Could not load students. Are you logged in?'
    });
  }

  // When "Delete" button is clicked.
  deleteStudent(id: number) {
    this.studentService.deleteStudent(id).subscribe({
      next: () => this.loadStudents(), // deleted: reload the list so the row disappears
      error: () => this.errorMessage = 'Could not delete this student.'
    });
  }
}
