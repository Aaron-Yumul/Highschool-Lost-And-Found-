import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { NgFor, NgIf, DatePipe, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Navbar } from '../../components/navbar/navbar';

@Component({
  selector: 'app-browse',
  imports: [RouterLink, NgFor, NgIf, DatePipe, TitleCasePipe, FormsModule, Navbar],
  templateUrl: './browse.html',
  styleUrl: './browse.scss'
})
export class Browse implements OnInit {
  items: any[] = [];
  filteredItems: any[] = [];
  loading = true;
  error = '';

  searchQuery = '';
  selectedType = '';
  selectedCategory = '';
  selectedStatus = 'active';

  categories = [
    'Bags', 'Electronics', 'Books & Supplies',
    'Clothing', 'Jewelry', 'IDs & Cards', 'Accessories', 'Other'
  ];

  // Contact modal
  showContactModal = false;
  selectedItem: any = null;
  contactMessage = '';
  contactLoading = false;
  contactSuccess = false;
  contactError = '';

  // Detail modal
  showDetailModal = false;
  detailItem: any = null;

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
    this.loadItems();
  }

  loadItems() {
    this.loading = true;
    this.http.get<any[]>('http://localhost:3000/api/items')
      .subscribe({
        next: (data) => {
          this.items = data;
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

  applyFilters() {
    this.filteredItems = this.items.filter(item => {
      const matchSearch = !this.searchQuery ||
        item.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        item.tags?.some((t: string) => t.toLowerCase().includes(this.searchQuery.toLowerCase()));
      const matchType = !this.selectedType || item.type === this.selectedType;
      const matchCategory = !this.selectedCategory || item.category === this.selectedCategory;
      const matchStatus = !this.selectedStatus || item.status === this.selectedStatus;
      return matchSearch && matchType && matchCategory && matchStatus;
    });
    this.cdr.detectChanges();
  }

  onSearchChange() { this.applyFilters(); }
  onFilterChange() { this.applyFilters(); }

  getStatusColor(status: string) {
    if (status === 'active') return 'status-active';
    if (status === 'claimed') return 'status-claimed';
    return 'status-resolved';
  }

  isLoggedIn() {
    return !!localStorage.getItem('token');
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/']);
    this.cdr.detectChanges();
  }

  markAsClaimed(id: string) {
    this.http.patch(`http://localhost:3000/api/items/${id}/status`,
      { status: 'claimed' },
      { headers: this.getHeaders() }
    ).subscribe({
      next: () => this.loadItems(),
      error: () => alert('Failed to update status')
    });
  }

  markAsUnclaim(id: string) {
  this.http.patch(`http://localhost:3000/api/items/${id}/status`,
    { status: 'active' },
    { headers: this.getHeaders() }
  ).subscribe({
    next: () => this.loadItems(),
    error: () => alert('Failed to update status')
  });
}

  // Detail modal
  openDetail(item: any) {
    this.detailItem = item;
    this.showDetailModal = true;
    this.cdr.detectChanges();
  }

  closeDetail() {
    this.showDetailModal = false;
    this.detailItem = null;
    this.cdr.detectChanges();
  }

  // Contact modal
  openContact(item: any) {
    if (!this.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (item.reportedBy?._id === currentUser.id) {
      alert('You cannot contact yourself!');
      return;
    }
    this.selectedItem = item;
    this.showContactModal = true;
    this.contactMessage = '';
    this.contactSuccess = false;
    this.contactError = '';
    this.cdr.detectChanges();
  }

  openContactFromDetail(item: any) {
    this.closeDetail();
    setTimeout(() => this.openContact(item), 200);
  }

  closeContact() {
    this.showContactModal = false;
    this.selectedItem = null;
    this.cdr.detectChanges();
  }

  sendContact() {
    if (!this.contactMessage.trim()) {
      this.contactError = 'Please enter a message';
      return;
    }
    this.contactLoading = true;
    this.contactError = '';

    this.http.post<any>('http://localhost:3000/api/messages', {
      itemId: this.selectedItem._id,
      receiverId: this.selectedItem.reportedBy._id,
      message: this.contactMessage
    }, { headers: this.getHeaders() })
    .subscribe({
      next: (data) => {
        this.contactLoading = false;
        if (data._id) {
          this.contactSuccess = true;
          this.cdr.detectChanges();
          setTimeout(() => {
            this.closeContact();
            this.router.navigate(['/messages']);
          }, 1500);
        } else {
          this.contactError = 'Failed to send message';
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.contactLoading = false;
        this.contactError = 'Server error. Please try again.';
        this.cdr.detectChanges();
      }
    });
  }
}