import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { HttpClient, HttpClientModule} from '@angular/common/http';
import { Observable } from 'rxjs';

interface Contact {
  id: number;
  name: string;
  email?: string | null;
  phone?: string;
  favorite?: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AsyncPipe, FormsModule, ReactiveFormsModule, HttpClientModule], // ← comma here
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  private http = inject(HttpClient);

  contactsForm = new FormGroup({
    name: new FormControl<string>(''),
    email: new FormControl<string | null>(null),
    phone: new FormControl<string>(''),
    favorite: new FormControl<boolean>(false)
  });

  contacts$: Observable<Contact[]> = this.getContacts();

  onFormSubmit(){
    const addContactRequest = {
      name: this.contactsForm.value.name,
      email: this.contactsForm.value.email,
      phone: this.contactsForm.value.phone,
      favorite: this.contactsForm.value.favorite,

    }
    this.http.post('https://localhost:7075/api/contacts', addContactRequest)
    .subscribe({
      next: (value) => {
        console.log(value);
        this.contacts$ = this.getContacts();
        this.contactsForm.reset();
      }
    });
    
  }
  private baseUrl = 'https://localhost:7075/api/contacts';

onDelete(id: number) {
  console.log('Deleting id:', id, '→', `${this.baseUrl}/${id}`);
  this.http.delete(`${this.baseUrl}/${id}`, { observe: 'response', responseType: 'text' })
    .subscribe({
      next: res => {
        console.log('DELETE status', res.status);   // expect 204 or 200
        this.contacts$ = this.getContacts();        // refresh list for async pipe
      },
      error: err => {
        console.error('DELETE failed', err);        // watch Console + Network tab
        alert(`Delete failed: ${err.status} ${err.statusText}`);
      }
    });
}

  private getContacts(): Observable<Contact[]> {
    return this.http.get<Contact[]>('https://localhost:7075/api/contacts'); // ensure this URL is correct & closed
  }
}
