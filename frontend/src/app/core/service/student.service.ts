import { Injectable } from '@angular/core';
import { Student } from '../models/Student';
import { StudentRequest } from '../models/StudentRequest';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  constructor(private httpClient: HttpClient) { }

  getAllStudents(): Observable<Student[]> {
    return this.httpClient.get<Student[]>('/api/students');
  }

  // Requests backend to delete one student (DELETE /api/students/{id}).
  // The backend answers 204 "No Content" (nothing to send back), hence <void>.
  deleteStudent(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/api/students/${id}`);
  }


  getStudentById(id: number): Observable<Student> {
    return this.httpClient.get<Student>(`/api/students/${id}`);
  }


  createStudent(student: StudentRequest): Observable<Student> {
    return this.httpClient.post<Student>('/api/students', student);
  }


  updateStudent(id: number, student: StudentRequest): Observable<Student> {
    return this.httpClient.put<Student>(`/api/students/${id}`, student);
  }


}
