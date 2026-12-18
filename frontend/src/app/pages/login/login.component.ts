import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { UserService } from '../../core/service/user.service';
import { Login } from '../../core/models/Login';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';



@Component({
  selector: 'app-login',
  imports: [CommonModule, MaterialModule],
  templateUrl: './login.component.html',
  standalone: true,
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  private userService = inject(UserService);  // calls the back-end
  private formBuilder = inject(FormBuilder);  // tool to build forms
  private destroyRef = inject(DestroyRef);    // closes call if user leaves the page
  private router = inject(Router);            // injects router (for login -> student page)
  
  loginForm: FormGroup = new FormGroup({});    // new form
  submitted: boolean = false;                           // has the user clicked "Login" yet?
  loading = false;                             // stays true while waiting for backend
  errorMessage = '';                           // Error message to show user
  successMessage = '';                         // Success message to show user

  // Runs once when the page opens: create the 2 boxes, both required
  ngOnInit() {
    this.loginForm = this.formBuilder.group({
      login: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  // Shortcut so the HTML can check each box easily
  get form() {
    return this.loginForm.controls;
  }

  // Runs when the user clicks "Login"
  onSubmit(): void {
    this.submitted = true;
    if (this.loginForm.invalid) {
      return;   // stop: a box is empty (red)
    }

  // Reset the messages and switch to "loading" mode
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // 1. Fill in the ticket from the form
    const credentials: Login = {
      login: this.loginForm.get('login')?.value,
      password: this.loginForm.get('password')?.value
    };

    // 2. Call the back-end, and hang up automatically if the user leaves the page
    this.userService.login(credentials)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        // 3a. Success: back-end sent token & it's now stored in browser
        next: (token) => {
          this.loading = false;
          localStorage.setItem('token', token); 
          this.successMessage = 'Login Succesful :) !';
          this.router.navigate(['/students'])       // auto navigate to students page
        },
        // 3b. Failure: wrong password, server down...
        error: (err) => {
          this.loading = false;
          this.errorMessage = this.readServerError(err);
        }
      });
  }

  // Translates back-end error messages for the user
  private readServerError(err: any): string {
    if (err.status === 0) {
      return 'Cannot reach the server. Is the back-end running?';
    }
    try {
      return JSON.parse(err.error).message;    // reads the "message" field
    } catch {
      return 'Unexpected error (' + err.status + '): But we are working on it, please come back later!';
    }
  }
}