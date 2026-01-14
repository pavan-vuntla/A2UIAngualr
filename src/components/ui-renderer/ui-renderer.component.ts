import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { A2UIComponent, A2UIProps } from '../../types/a2ui.types';

@Component({
  selector: 'app-ui-renderer',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (node) {
      @switch (node.type) {
        
        <!-- CONTAINER -->
        @case ('container') {
          <div [class]="getContainerClass(node.props)">
            @for (child of node.children; track $index) {
              <app-ui-renderer 
                [node]="child" 
                (action)="onActionTrigger($event)">
              </app-ui-renderer>
            }
          </div>
        }

        <!-- CARD -->
        @case ('card') {
          <div [class]="getCardClass(node.props)">
            @for (child of node.children; track $index) {
              <app-ui-renderer 
                [node]="child" 
                (action)="onActionTrigger($event)">
              </app-ui-renderer>
            }
          </div>
        }

        <!-- TEXT -->
        @case ('text') {
          <p [class]="getTextClass(node.props)">
            {{ node.props?.content }}
          </p>
        }

        <!-- MARKDOWN (Simplified text block) -->
        @case ('markdown') {
          <div class="prose prose-invert prose-sm max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap">
            {{ node.props?.content }}
          </div>
        }

        <!-- BUTTON -->
        @case ('button') {
          <button 
            type="button"
            [class]="getButtonClass(node.props)"
            (click)="handleAction(node.props?.action)">
            {{ node.props?.label || 'Action' }}
          </button>
        }

        <!-- INPUT -->
        @case ('input') {
          <div class="w-full">
            @if(node.props?.label) {
              <label class="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                {{node.props?.label}}
              </label>
            }
            <input 
              type="text" 
              [placeholder]="node.props?.placeholder || ''"
              class="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        }

        <!-- IMAGE -->
        @case ('image') {
          <div class="rounded-lg overflow-hidden border border-gray-700/50 bg-gray-900/50">
            <img 
              [src]="node.props?.src" 
              [alt]="node.props?.alt || 'Image'" 
              class="w-full h-auto object-cover opacity-90 hover:opacity-100 transition-opacity" 
              loading="lazy"
            />
          </div>
        }

        <!-- DIVIDER -->
        @case ('divider') {
          <div class="h-px w-full bg-gray-800 my-2"></div>
        }

        <!-- BADGE -->
        @case ('badge') {
          <span [class]="getBadgeClass(node.props)">
            {{ node.props?.label }}
          </span>
        }
        
        <!-- LIST -->
        @case ('list') {
           <ul class="space-y-2 w-full">
            @for (child of node.children; track $index) {
              <app-ui-renderer 
                [node]="child" 
                (action)="onActionTrigger($event)">
              </app-ui-renderer>
            }
           </ul>
        }
        
        <!-- LIST ITEM -->
        @case ('list-item') {
          <li class="flex items-start gap-2 text-gray-300 bg-gray-800/30 p-2 rounded-md">
            <span class="text-indigo-400 mt-1">•</span>
            <span>{{ node.props?.content }}</span>
          </li>
        }

      }
    }
  `
})
export class UiRendererComponent {
  @Input({ required: true }) node!: A2UIComponent;
  @Output() action = new EventEmitter<string>();

  onActionTrigger(event: string) {
    this.action.emit(event);
  }

  handleAction(actionId?: string) {
    if (actionId) {
      this.action.emit(actionId);
    }
  }

  getContainerClass(props?: A2UIProps): string {
    const direction = props?.direction === 'row' ? 'flex-row' : 'flex-col';
    const align = props?.align === 'center' ? 'items-center' : props?.align === 'end' ? 'items-end' : 'items-start';
    
    let gap = 'gap-4';
    if (props?.gap === 'sm') gap = 'gap-2';
    if (props?.gap === 'lg') gap = 'gap-6';
    if (props?.gap === 'none') gap = 'gap-0';

    return `flex ${direction} ${align} ${gap} w-full`;
  }

  getCardClass(props?: A2UIProps): string {
    const base = "rounded-xl p-4 w-full backdrop-blur-sm transition-all";
    if (props?.variant === 'filled') {
      return `${base} bg-gray-800/50 border border-gray-700/50 hover:bg-gray-800/80`;
    }
    return `${base} border border-gray-700/50 hover:border-gray-600/50`;
  }

  getTextClass(props?: A2UIProps): string {
    let cls = "leading-normal ";
    
    // Size
    switch (props?.size) {
      case 'sm': cls += 'text-xs '; break;
      case 'lg': cls += 'text-lg '; break;
      case 'xl': cls += 'text-2xl font-light tracking-tight '; break;
      default: cls += 'text-sm '; break;
    }

    // Color
    if (props?.color) {
      // Allow passing tailwind classes directly or map them.
      // For safety/simplicity in this demo, we assume the model passes simple color names or we default.
      // We'll trust the model to send valid tailwind like 'text-red-500' or default to gray.
       if (props.color.startsWith('text-')) cls += `${props.color} `;
       else cls += 'text-gray-300 ';
    } else {
      cls += 'text-gray-300 ';
    }

    if (props?.bold) cls += 'font-semibold ';
    if (props?.italic) cls += 'italic ';

    return cls;
  }

  getButtonClass(props?: A2UIProps): string {
    const base = "px-4 py-2 rounded-lg text-sm font-medium transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900";
    
    switch (props?.variant) {
      case 'primary': return `${base} bg-indigo-600 hover:bg-indigo-500 text-white focus:ring-indigo-500 shadow-lg shadow-indigo-500/20`;
      case 'danger': return `${base} bg-red-600 hover:bg-red-500 text-white focus:ring-red-500`;
      case 'outline': return `${base} border border-gray-600 hover:bg-gray-800 text-gray-300 hover:text-white focus:ring-gray-500`;
      default: return `${base} bg-gray-800 hover:bg-gray-700 text-white focus:ring-gray-600`;
    }
  }

  getBadgeClass(props?: A2UIProps): string {
    const base = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
    switch (props?.variant) {
      case 'success': return `${base} bg-green-900/50 text-green-400 border border-green-800`;
      case 'danger': return `${base} bg-red-900/50 text-red-400 border border-red-800`;
      default: return `${base} bg-indigo-900/50 text-indigo-400 border border-indigo-800`;
    }
  }
}
