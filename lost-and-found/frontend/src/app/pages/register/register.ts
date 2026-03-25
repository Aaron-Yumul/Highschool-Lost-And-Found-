import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink, NgIf],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {
  formData = { name: '', email: '', password: '', confirmPassword: '' };
  error = '';
  success = '';
  loading = false;

  constructor(private router: Router) {}

  onSubmit() {
    this.error = '';

    if (this.formData.password !== this.formData.confirmPassword) {
      this.error = 'Passwords do not match';
      return;
    }

    this.loading = true;

    fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: this.formData.name,
        email: this.formData.email,
        password: this.formData.password
      })
    })
    .then(res => res.json())
    .then(data => {
      this.loading = false;
      if (data.message === 'Registered successfully') {
        this.success = 'Account created! Redirecting to login...';
        setTimeout(() => this.router.navigate(['/login']), 2000);
      } else {
        this.error = data.message || 'Registration failed';
      }
    })
    .catch(() => {
      this.loading = false;
      this.error = 'Server error. Please try again.';
    });
  }
}