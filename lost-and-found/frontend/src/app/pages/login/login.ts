import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, NgIf],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  formData = { email: '', password: '' };
  error = '';
  loading = false;

  constructor(private router: Router) {}

  onSubmit() {
    this.loading = true;
    this.error = '';

    fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(this.formData)
    })
    .then(res => res.json())
    .then(data => {
      this.loading = false;
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        if (data.user.role === 'admin') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/browse']);
        }
      } else {
        this.error = data.message || 'Login failed';
      }
    })
    .catch(() => {
      this.loading = false;
      this.error = 'Server error. Please try again.';
    });
  }
}