import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { NgFor, NgIf, DatePipe, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Navbar } from '../../components/navbar/navbar';

@Component({
  selector: 'app-admin',
  imports: [RouterLink, NgFor, NgIf, DatePipe, TitleCasePipe, FormsModule, Navbar],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class Admin implements OnInit {
  items: any[] = [];
  filteredItems: any[] = [];
  users: any[] = [];
  filteredUsers: any[] = [];
  loading = true;
  error = '';
  activeTab = 'all';
  activePage = 'items';
  searchQuery = '';
  userSearchQuery = '';

  stats = { total: 0, lost: 0, found: 0, claimed: 0, resolved: 0 };
  userStats = { total: 0, admins: 0, regular: 0 };

  constructor(
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  getHeaders() {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ 'Authorization': `Bearer ${token}` });
  }

  ngOnInit() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user || user.role !== 'admin') {
      this.router.navigate(['/']);
      return;
    }
    this.loadItems();
    this.loadUsers();
  }

  // ITEMS
  loadItems() {
    this.loading = true;
    this.http.get<any[]>('http://localhost:3000/api/items', { headers: this.getHeaders() })
      .subscribe({
        next: (data) => {
          this.items = data;
          this.computeStats();
          this.applyFilters();
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = 'Failed to load items.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  computeStats() {
    this.stats.total = this.items.length;
    this.stats.lost = this.items.filter(i => i.type === 'lost').length;
    this.stats.found = this.items.filter(i => i.type === 'found').length;
    this.stats.claimed = this.items.filter(i => i.status === 'claimed').length;
    this.stats.resolved = this.items.filter(i => i.status === 'resolved').length;
  }

  applyFilters() {
    let result = this.items;
    if (this.activeTab === 'lost') result = result.filter(i => i.type === 'lost');
    if (this.activeTab === 'found') result = result.filter(i => i.type === 'found');
    if (this.activeTab === 'claimed') result = result.filter(i => i.status === 'claimed');
    if (this.activeTab === 'resolved') result = result.filter(i => i.status === 'resolved');
    if (this.searchQuery) {
      result = result.filter(i =>
        i.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        i.reportedBy?.name?.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }
    this.filteredItems = result;
    this.cdr.detectChanges();
  }

  setTab(tab: string) {
    this.activeTab = tab;
    this.applyFilters();
  }

  updateStatus(id: string, status: string) {
    this.http.patch(`http://localhost:3000/api/items/${id}/status`,
      { status },
      { headers: this.getHeaders() }
    ).subscribe({
      next: () => this.loadItems(),
      error: () => alert('Failed to update status')
    });
  }

  deleteItem(id: string) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    this.http.delete(`http://localhost:3000/api/items/${id}`, { headers: this.getHeaders() })
      .subscribe({
        next: () => this.loadItems(),
        error: () => alert('Failed to delete item')
      });
  }

  // USERS
  loadUsers() {
    this.http.get<any[]>('http://localhost:3000/api/users', { headers: this.getHeaders() })
      .subscribe({
        next: (data) => {
          this.users = data;
          this.computeUserStats();
          this.applyUserFilters();
          this.cdr.detectChanges();
        },
        error: () => { this.cdr.detectChanges(); }
      });
  }

  computeUserStats() {
    this.userStats.total = this.users.length;
    this.userStats.admins = this.users.filter(u => u.role === 'admin').length;
    this.userStats.regular = this.users.filter(u => u.role === 'user').length;
  }

  applyUserFilters() {
    this.filteredUsers = this.users.filter(u =>
      !this.userSearchQuery ||
      u.name.toLowerCase().includes(this.userSearchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(this.userSearchQuery.toLowerCase())
    );
    this.cdr.detectChanges();
  }

  updateUserRole(id: string, role: string) {
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (id === currentUser.id) {
      alert('You cannot change your own role!');
      return;
    }
    this.http.patch(`http://localhost:3000/api/users/${id}/role`,
      { role },
      { headers: this.getHeaders() }
    ).subscribe({
      next: () => this.loadUsers(),
      error: () => alert('Failed to update role')
    });
  }

  deleteUser(id: string) {
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (id === currentUser.id) {
      alert('You cannot delete your own account!');
      return;
    }
    if (!confirm('Are you sure you want to delete this user?')) return;
    this.http.delete(`http://localhost:3000/api/users/${id}`, { headers: this.getHeaders() })
      .subscribe({
        next: () => this.loadUsers(),
        error: () => alert('Failed to delete user')
      });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}