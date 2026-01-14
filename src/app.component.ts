import { Component, ElementRef, ViewChild, signal, inject, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GenAiService } from './services/gen-ai.service';
import { UiRendererComponent } from './components/ui-renderer/ui-renderer.component';
import { ChatMessage, A2UIComponent } from './types/a2ui.types';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, UiRendererComponent],
  templateUrl: './app.component.html'
})
export class AppComponent implements AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  
  private genAiService = inject(GenAiService);
  
  messages = signal<ChatMessage[]>([]);
  userInput = signal<string>('');
  isLoading = signal<boolean>(false);

  // Initial greeting
  constructor() {
    this.addSystemMessage({
      type: 'container',
      props: { direction: 'col', gap: 'md' },
      children: [
        {
          type: 'card',
          props: { variant: 'filled' },
          children: [
             {
               type: 'container',
               props: { direction: 'row', align: 'center', gap: 'md' },
               children: [
                 { type: 'text', props: { content: '✨', size: 'xl' } },
                 { type: 'text', props: { content: 'A2UI Interface Ready', size: 'lg', bold: true, color: 'text-white' } }
               ]
             },
             { type: 'divider' },
             { type: 'text', props: { content: 'I am a generative UI assistant. Ask me anything, and I will construct a unique interface for you.', size: 'md' } },
             { 
                type: 'container', 
                props: { direction: 'row', gap: 'sm' }, 
                children: [
                  { type: 'button', props: { label: 'Show me a product card', action: 'demo_product', variant: 'primary' } },
                  { type: 'button', props: { label: 'Create a list', action: 'demo_list', variant: 'secondary' } }
                ]
             }
          ]
        }
      ]
    });
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }

  async sendMessage() {
    const text = this.userInput();
    if (!text.trim() || this.isLoading()) return;

    // Add User Message
    this.messages.update(msgs => [...msgs, {
      role: 'user',
      content: text,
      timestamp: new Date()
    }]);

    this.userInput.set('');
    this.isLoading.set(true);

    // Prepare History for Context
    const history = this.messages().map(m => ({
      role: m.role,
      parts: [{ text: m.role === 'user' ? m.content : JSON.stringify(m.ui) }]
    }));

    try {
      const uiResponse = await this.genAiService.generateResponse(text, history);
      this.addSystemMessage(uiResponse);
    } catch (error) {
      console.error(error);
    } finally {
      this.isLoading.set(false);
    }
  }

  handleUiAction(actionId: string) {
    // Treat UI actions as user prompts
    let prompt = '';
    switch(actionId) {
      case 'demo_product': prompt = 'Generate a stylish product card for high-end headphones with an image, price, and buy button.'; break;
      case 'demo_list': prompt = 'Create a checklist of 5 things to do for a healthy morning routine.'; break;
      default: prompt = `I clicked action: ${actionId}. What happens now?`; break;
    }
    
    this.userInput.set(prompt);
    this.sendMessage();
  }

  private addSystemMessage(ui: A2UIComponent) {
    this.messages.update(msgs => [...msgs, {
      role: 'model',
      ui: ui,
      timestamp: new Date()
    }]);
  }
}
