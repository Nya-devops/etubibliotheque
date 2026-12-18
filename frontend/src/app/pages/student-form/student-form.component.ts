import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StudentService } from '../../core/service/student.service';
import { StudentRequest } from '../../core/models/StudentRequest';

@Component({
  selector: 'app-student-form',
  imports: [ReactiveFormsModule],
  templateUrl: './student-form.component.html',
  styleUrl: './student-form.component.css'
})
export class StudentFormComponent implements OnInit {
  private studentService = inject(StudentService);
  private formBuilder = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Same form shape as the register page: one entry per field, all required.
  studentForm: FormGroup = this.formBuilder.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', Validators.required]
  });

  // Student id read from the URL. Stays null on students/new (add mode).
  studentId: number | null = null;

  errorMessage = '';

  ngOnInit() {
    // Reads ":id" from the URL. Only present on students/:id/edit.
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      // Edit mode: loads the existing student and fills in the form.
      this.studentId = Number(id);
      this.studentService.getStudentById(this.studentId).subscribe({
        next: (student) => this.studentForm.patchValue(student),
        error: () => this.errorMessage = 'Could not load this student.'
      });
    }
  }

  onSubmit() {
    if (this.studentForm.invalid) {
      return;
    }

    const student: StudentRequest = this.studentForm.value;

    // Picks the request to send: update if an id exists, create otherwise.
    const request = this.studentId
      ? this.studentService.updateStudent(this.studentId, student)
      : this.studentService.createStudent(student);

    request.subscribe({
      next: () => this.router.navigate(['/students']),
      error: () => this.errorMessage = 'Could not save this student.'
    });
  }
}
