import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { X, Plus } from 'lucide-react';

export interface Quote {
  id: string;
  text: string;
  author: string;
  title: string;
  page?: string;
  tags: string[];
  date: string;
}

interface QuoteFormProps {
  onSave: (quote: Omit<Quote, 'id' | 'date'>) => void;
  onCancel: () => void;
  existingTags: string[];
}

export function QuoteForm({ onSave, onCancel, existingTags }: QuoteFormProps) {
  const [text, setText] = useState('');
  const [author, setAuthor] = useState('');
  const [title, setTitle] = useState('');
  const [page, setPage] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Filter suggestions based on input
  const suggestions = tagInput.trim()
    ? existingTags.filter(
        tag =>
          tag.toLowerCase().includes(tagInput.toLowerCase()) &&
          !tags.includes(tag)
      )
    : [];

  const handleAddTag = (tagToAdd?: string) => {
    const finalTag = tagToAdd || tagInput.trim();
    if (finalTag && !tags.includes(finalTag)) {
      setTags([...tags, finalTag]);
      setTagInput('');
      setShowSuggestions(false);
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && author.trim() && title.trim()) {
      onSave({
        text: text.trim(),
        author: author.trim(),
        title: title.trim(),
        page: page.trim() || undefined,
        tags
      });
      // Reset form
      setText('');
      setAuthor('');
      setTitle('');
      setPage('');
      setTags([]);
      setTagInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="text">Cita *</Label>
        <Textarea
          id="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escribe la cita aquí..."
          className="min-h-[120px] resize-none"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="author">Autor *</Label>
        <Input
          id="author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Nombre del autor"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Libro / Artículo *</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título de la obra"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="page">Página (opcional)</Label>
        <Input
          id="page"
          value={page}
          onChange={(e) => setPage(e.target.value)}
          placeholder="Ej: 42, p. 42-43"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="tags">Temas / Etiquetas</Label>
        <div className="relative flex gap-2">
          <div className="relative flex-1">
            <Input
              id="tags"
              value={tagInput}
              onChange={(e) => {
                setTagInput(e.target.value);
                setShowSuggestions(true);
              }}
              onKeyPress={handleKeyPress}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => {
                // Delay to allow click on suggestions
                setTimeout(() => setShowSuggestions(false), 200);
              }}
              placeholder="Agregar tema..."
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-48 overflow-y-auto">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleAddTag(suggestion)}
                    className="w-full text-left px-3 py-2 hover:bg-accent hover:text-accent-foreground text-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button 
            type="button" 
            onClick={() => handleAddTag()}
            size="icon"
            variant="outline"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {tags.map((tag) => (
              <div
                key={tag}
                className="flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:bg-primary/20 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-3 mt-4">
        <Button type="submit" className="flex-1">
          Guardar Cita
        </Button>
        <Button type="button" onClick={onCancel} variant="outline" className="flex-1">
          Cancelar
        </Button>
      </div>
    </form>
  );
}