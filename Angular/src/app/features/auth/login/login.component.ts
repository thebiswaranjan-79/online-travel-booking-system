
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

// Defines metadata for the component
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
// Declares the LoginComponent class and implements OnInit lifecycle hook
export class LoginComponent implements OnInit {

  // Variables to hold error/success messages and loading state
  loginForm!: FormGroup;
  errorMessage = '';
  successMessage = '';
  loading = false;

  // Injecting FormBuilder, AuthService, and Router via constructor
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}
  // Lifecycle hook: initializes the login form and checks login status
  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });

    // Redirect if already logged in
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/']);
    }
  }

  login(): void {
    // Check if form is valid before proceeding
    if (this.loginForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const { email, password } = this.loginForm.value; //Destructure email and password from form values

      // Call login method from AuthService and subscribe to the response
      this.authService.login(email, password).subscribe({
        next: () => {
          this.successMessage = 'Login successful!';
          this.router.navigate(['/']);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Login failed. Please check your credentials.';
          this.loading = false;
        },
        complete: () => {
          this.loading = false;
        }
      });
    }
    // If form is invalid, mark all fields as touched to display validation errors
    else {
      this.loginForm.markAllAsTouched();
    }
  }
}
