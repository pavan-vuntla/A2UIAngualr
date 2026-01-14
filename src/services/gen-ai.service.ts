import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GenAiService {
  private http = inject(HttpClient);
  // Pointing to the local FastAPI Python server
  // Ensure your server.py is running on port 8000
  private apiUrl = 'http://localhost:8000/api/chat';

  constructor() {}

  async generateResponse(userMessage: string, history: any[] = []): Promise<any> {
    try {
      // Send the prompt and history to the Python backend
      const response = await firstValueFrom(
        this.http.post<any>(this.apiUrl, { 
          message: userMessage, 
          history: history 
        })
      );
      
      return response;
    } catch (error) {
      // Improved error logging
      if (error instanceof HttpErrorResponse) {
        console.error('API Error Status:', error.status);
        console.error('API Error Message:', error.message);
        console.error('API Error Body:', JSON.stringify(error.error, null, 2));
      } else {
        console.error('Unknown Error:', error);
      }

      // Fallback UI in case of backend failure
      return {
        type: 'container',
        props: { direction: 'col', gap: 'md' },
        children: [
          { 
            type: 'badge', 
            props: { label: 'Backend Error', variant: 'danger' } 
          },
          { 
            type: 'text', 
            props: { 
              content: 'Could not connect to the Python Agent. Make sure `server.py` is running on port 8000.', 
              color: 'text-red-400' 
            } 
          }
        ]
      };
    }
  }
}