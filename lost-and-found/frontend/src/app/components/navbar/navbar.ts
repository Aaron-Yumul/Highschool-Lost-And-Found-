import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, NgIf],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar implements OnInit, OnDestroy {
  unreadCount = 0;
  private intervalId: any;
  private storageListener: any;

  constructor(
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (this.isLoggedIn()) {
      this.loadUnreadCount();

      // Poll every 15 seconds
      this.intervalId = setInterval(() => {
        if (this.isLoggedIn()) this.loadUnreadCount();
      }, 500);

      // Listen for localStorage changes from messages page
      this.storageListener = () => {
        const count = localStorage.getItem('unreadCount');
        if (count !== null) {
          this.unreadCount = parseInt(count);
          this.cdr.detectChanges();
        }
      };
      window.addEventListener('storage', this.storageListener);
    }
  }

  ngOnDestroy() {
    if (this.intervalId) clearInterval(this.intervalId);
    if (this.storageListener) window.removeEventListener('storage', this.storageListener);
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ 'Authorization': `Bearer ${token}` });
  }

  loadUnreadCount() {
    this.http.get<any>('http://localhost:3000/api/messages/unread/count', {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.unreadCount = data.count;
        localStorage.setItem('unreadCount', data.count.toString());
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  isLoggedIn() {
    return !!localStorage.getItem('token');
  }

  isAdmin() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.role === 'admin';
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('unreadCount');
    this.router.navigate(['/']);
  }
}