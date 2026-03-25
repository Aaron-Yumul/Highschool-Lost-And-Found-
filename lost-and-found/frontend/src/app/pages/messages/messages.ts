import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { NgFor, NgIf, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Navbar } from '../../components/navbar/navbar';

@Component({
  selector: 'app-messages',
  imports: [RouterLink, NgFor, NgIf, DatePipe, FormsModule, Navbar],
  templateUrl: './messages.html',
  styleUrl: './messages.scss'
})
export class Messages implements OnInit {
  conversations: any[] = [];
  messages: any[] = [];
  selectedConversation: any = null;
  newMessage = '';
  loading = true;
  sending = false;
  currentUser: any = null;
  private apiUrl = 'http://localhost:3000/api/messages';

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
    const user = localStorage.getItem('user');
    if (!user) { this.router.navigate(['/login']); return; }
    this.currentUser = JSON.parse(user);
    this.loadConversations();
  }

  loadConversations() {
    this.http.get<any[]>(`${this.apiUrl}/conversations`, { headers: this.getHeaders() })
      .subscribe({
        next: (data) => {
          this.conversations = data;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.conversations = [];
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  selectConversation(conv: any) {
    this.selectedConversation = conv;
    this.loadMessages(conv.itemId._id, conv.otherUser._id);
  }

  loadMessages(itemId: string, otherUserId: string) {
  const token = localStorage.getItem('token');
  this.http.get<any[]>(`${this.apiUrl}/${itemId}/${otherUserId}`, {
    headers: this.getHeaders()
  }).subscribe({
    next: (data) => {
      this.messages = Array.isArray(data) ? data : [];
      if (this.selectedConversation) this.selectedConversation.unread = 0;
      // Reset total unread count in navbar
      this.refreshNavbarCount();
      this.cdr.detectChanges();
    },
    error: () => {
      this.messages = [];
      this.cdr.detectChanges();
    }
  });
}

  refreshNavbarCount() {
    this.http.get<any>(`${this.apiUrl}/unread/count`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        // Store in localStorage so navbar can pick it up
        localStorage.setItem('unreadCount', data.count.toString());
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.selectedConversation) return;
    this.sending = true;
    const body = {
      itemId: this.selectedConversation.itemId._id,
      receiverId: this.selectedConversation.otherUser._id,
      message: this.newMessage
    };
    this.http.post<any>(`${this.apiUrl}`, body, { headers: this.getHeaders() })
      .subscribe({
        next: (data) => {
          this.messages.push(data);
          this.newMessage = '';
          this.sending = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.sending = false;
          this.cdr.detectChanges();
        }
      });
  }

  isMe(senderId: string) {
    return senderId === this.currentUser.id;
  }
}