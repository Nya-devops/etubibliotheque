import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { StudentDetailsComponent } from './student-details.component';
import { StudentService } from '../../core/service/student.service';

describe('StudentDetailsComponent', () => {
  let component: StudentDetailsComponent;
  let fixture: ComponentFixture<StudentDetailsComponent>;
  // Fake StudentService returning JOHNNY BRAVO.
  const studentService = {
    getStudentById: jest.fn(() => of(
      { id: 1, firstName: 'JOHNNY', lastName: 'BRAVO', email: 'johnny.bravo@example.com', createdAt: '', updatedAt: '' }
    ))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentDetailsComponent],
      providers: [
        provideRouter([]),
        { provide: StudentService, useValue: studentService },
        // Simulates the URL students/1
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudentDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads student 1 on open', () => {
    expect(studentService.getStudentById).toHaveBeenCalledWith(1);
    expect(component.student?.firstName).toBe('JOHNNY');
  });
});
