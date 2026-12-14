import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { UserService } from '../../core/service/user.service';
import { Login } from '../../core/models/Login';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';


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
  loginForm: FormGroup = new FormGroup({});    // new form
  submitted = false;                           // has the user clicked "Login" yet?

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

    // 1. Fill in the ticket from the form
    const credentials: Login = {
      login: this.loginForm.get('login')?.value,
      password: this.loginForm.get('password')?.value
    };

    // 2. Call the back-end, and hang up automatically if the user leaves the page
    this.userService.login(credentials)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        // 3a. Success: the back-end sent us a token
        next: (token) => {
          console.log('Login OK, token:', token);   // temporary
        },
        // 3b. Failure: wrong password, server down...
        error: (err) => {
          console.log('Login failed:', err.status);  // temporary
        }
      });
  }
}