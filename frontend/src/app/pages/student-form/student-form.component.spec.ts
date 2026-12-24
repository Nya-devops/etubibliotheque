import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { StudentFormComponent } from './student-form.component';
import { StudentService } from '../../core/service/student.service';

// Add mode: URL students/new (no id in the URL)
describe('StudentFormComponent', () => {
  let component: StudentFormComponent;
  let fixture: ComponentFixture<StudentFormComponent>;
  // Fake StudentService: answers immediately, no back-end call.
  const studentService = { createStudent: jest.fn(() => of({})) };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentFormComponent],
      providers: [
        provideRouter([]),
        { provide: StudentService, useValue: studentService },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({}) } } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudentFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('valid form: creates the student and goes back to /students', () => {
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    component.studentForm.setValue({ firstName: 'JOHNNY', lastName: 'BRAVO', email: 'johnny.bravo@example.com' });

    component.onSubmit();

    expect(studentService.createStudent).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/students']);
  });
});
