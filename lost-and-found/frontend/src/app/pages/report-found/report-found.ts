import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { Navbar } from '../../components/navbar/navbar';

@Component({
  selector: 'app-report-found',
  imports: [FormsModule, RouterLink, NgIf, Navbar],
  templateUrl: './report-found.html',
  styleUrl: './report-found.scss'
})
export class ReportFound {
  formData = {
    title: '',
    category: '',
    description: '',
    location: '',
    date: '',
    contact: '',
    tags: ''
  };

  selectedFile: File | null = null;
  previewUrl: string | null = null;
  loading = false;
  error = '';
  success = false;

  constructor(private router: Router) {}

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.previewUrl = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    this.loading = true;
    this.error = '';

    const token = localStorage.getItem('token');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    const formDataObj = new FormData();
    formDataObj.append('type', 'found');
    formDataObj.append('title', this.formData.title);
    formDataObj.append('category', this.formData.category);
    formDataObj.append('description', this.formData.description);
    formDataObj.append('location', this.formData.location);
    formDataObj.append('date', this.formData.date);
    formDataObj.append('contact', this.formData.contact);
    formDataObj.append('tags', this.formData.tags);
    if (this.selectedFile) {
      formDataObj.append('image', this.selectedFile);
    }

    fetch('http://localhost:3000/api/items', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formDataObj
    })
    .then(res => res.json())
    .then(data => {
      this.loading = false;
      if (data._id) {
        this.success = true;
        setTimeout(() => this.router.navigate(['/browse']), 2000);
      } else {
        this.error = data.message || 'Submission failed';
      }
    })
    .catch(() => {
      this.loading = false;
      this.error = 'Server error. Please try again.';
    });
  }
}