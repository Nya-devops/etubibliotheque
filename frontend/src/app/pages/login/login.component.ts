import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';

@Component({
  selector: 'app-login',
  imports: [CommonModule, MaterialModule],
  templateUrl: './login.component.html',
  standalone: true,
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  private formBuilder = inject(FormBuilder);   // tool to build forms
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
    console.log('Form OK:', this.loginForm.value);   // temporary
  }
}