import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentService } from '../../core/service/student.service';
import { Student } from '../../core/models/Student';

@Component({
  selector: 'app-student-details',
  imports: [RouterLink],
  templateUrl: './student-details.component.html',
  styleUrl: './student-details.component.css'
})
export class StudentDetailsComponent implements OnInit {
  private studentService = inject(StudentService);
  private route = inject(ActivatedRoute);

  // Student displayed on the page. Stays null until the backend answers.
  student: Student | null = null;

  errorMessage = '';

  ngOnInit() {
    // Reads ":id" from the URL (students/:id).
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.studentService.getStudentById(id).subscribe({
      next: (student) => this.student = student,
      error: () => this.errorMessage = 'Could not load this student.'
    });
  }
}
