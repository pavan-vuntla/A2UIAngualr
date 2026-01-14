export type A2UIComponentType = 
  | 'container' 
  | 'text' 
  | 'markdown'
  | 'button' 
  | 'input' 
  | 'image' 
  | 'card' 
  | 'divider' 
  | 'badge'
  | 'list'
  | 'list-item';

export interface A2UIProps {
  label?: string;
  content?: string;
  src?: string;
  alt?: string;
  action?: string; // Event ID to emit
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline' | 'success' | 'filled';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  direction?: 'row' | 'col';
  align?: 'start' | 'center' | 'end' | 'between';
  gap?: 'sm' | 'md' | 'lg' | 'none';
  placeholder?: string;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  class?: string; // Helper for extra utility classes if strictly needed
}

export interface A2UIComponent {
  id?: string;
  type: A2UIComponentType;
  props?: A2UIProps;
  children?: A2UIComponent[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content?: string; // For user text
  ui?: A2UIComponent; // For model UI response
  timestamp: Date;
}