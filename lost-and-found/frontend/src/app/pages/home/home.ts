import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../components/navbar/navbar';

@Component({
  selector: 'app-home',
  imports: [RouterLink, NgFor, NgIf, Navbar],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  stats = [
    { number: '0', label: 'Items Reported' },
    { number: '0', label: 'Items Reunited' },
    { number: '0', label: 'Active Listings' },
  ];

categories = [
  { icon: 'fas fa-shopping-bag', name: 'Bags' },
  { icon: 'fas fa-mobile-alt', name: 'Electronics' },
  { icon: 'fas fa-book', name: 'Books & Supplies' },
  { icon: 'fas fa-tshirt', name: 'Clothing' },
  { icon: 'fas fa-gem', name: 'Jewelry' },
  { icon: 'fas fa-id-card', name: 'IDs & Cards' },
];


  heroItems: any[] = [];

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.http.get<any[]>('http://localhost:3000/api/items')
      .subscribe({
        next: (items) => {
          const total = items.length;
          const reunited = items.filter(i => i.status === 'resolved' || i.status === 'claimed').length;
          const active = items.filter(i => i.status === 'active').length;

          this.stats = [
            { number: total + '+', label: 'Items Reported' },
            { number: reunited + '+', label: 'Items Claimed' },
            { number: active + '+', label: 'Active Listings' },
          ];

          // Get 2 most recent items for hero cards
          this.heroItems = items.slice(0, 2);
          this.cdr.detectChanges();
        },
        error: () => {}
      });
  }

  getCategoryIcon(category: string): string {
  const icons: any = {
    'Bags': 'fas fa-shopping-bag',
    'Electronics': 'fas fa-mobile-alt',
    'Books & Supplies': 'fas fa-book',
    'Clothing': 'fas fa-tshirt',
    'Jewelry': 'fas fa-gem',
    'IDs & Cards': 'fas fa-id-card',
    'Accessories': 'fas fa-glasses',
    'Other': 'fas fa-box'
  };
  return icons[category] || 'fas fa-box';
}
}