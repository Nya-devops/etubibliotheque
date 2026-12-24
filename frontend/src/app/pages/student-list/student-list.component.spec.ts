import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { StudentListComponent } from './student-list.component';
import { StudentService } from '../../core/service/student.service';

describe('StudentListComponent', () => {
  let component: StudentListComponent;
  let fixture: ComponentFixture<StudentListComponent>;
  // Fake StudentService returning 2 students.
  const studentService = {
    getAllStudents: jest.fn(() => of([
      { id: 1, firstName: 'JOHNNY', lastName: 'BRAVO', email: 'johnny.bravo@example.com', createdAt: '', updatedAt: '' },
      { id: 2, firstName: 'SOPHIE', lastName: 'CLARKE', email: 'sophie.clarke@example.com', createdAt: '', updatedAt: '' }
    ])),
    deleteStudent: jest.fn(() => of(undefined))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentListComponent],
      providers: [
        provideRouter([]),
        { provide: StudentService, useValue: studentService },
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudentListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads the 2 students on open', () => {
    expect(component.students.length).toBe(2);
  });

  it('delete: calls deleteStudent with the id', () => {
    component.deleteStudent(1);
    expect(studentService.deleteStudent).toHaveBeenCalledWith(1);
  });
});
