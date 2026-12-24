import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { StudentService } from './student.service';

// Checks that each method sends the right request (method + URL + body).
describe('StudentService', () => {
  let service: StudentService;
  let httpMock: HttpTestingController;
  const johnny = { firstName: 'JOHNNY', lastName: 'BRAVO', email: 'johnny.bravo@example.com' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(StudentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getAllStudents sends GET /api/students', () => {
    service.getAllStudents().subscribe();
    expect(httpMock.expectOne('/api/students').request.method).toBe('GET');
  });

  it('getStudentById sends GET /api/students/1', () => {
    service.getStudentById(1).subscribe();
    expect(httpMock.expectOne('/api/students/1').request.method).toBe('GET');
  });

  it('createStudent sends POST /api/students with the student', () => {
    service.createStudent(johnny).subscribe();
    const req = httpMock.expectOne('/api/students');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(johnny);
  });

  it('updateStudent sends PUT /api/students/1 with the new data', () => {
    service.updateStudent(1, johnny).subscribe();
    const req = httpMock.expectOne('/api/students/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(johnny);
  });

  it('deleteStudent sends DELETE /api/students/1', () => {
    service.deleteStudent(1).subscribe();
    expect(httpMock.expectOne('/api/students/1').request.method).toBe('DELETE');
  });
});
