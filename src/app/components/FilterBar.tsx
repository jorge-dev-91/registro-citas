import { useState, useMemo, useRef, useEffect } from 'react';
import { Input } from './ui/input';
import { Search, X, Tag, User, Book } from 'lucide-react';

export interface Filter {
  type: 'tag' | 'author' | 'book';
  value: string;
}

interface FilterBarProps {
  allTags: string[];
  allAuthors: string[];
  allBooks: string[];
  filters: Filter[];
  onFiltersChange: (filters: Filter[]) => void;
  searchText: string;
  onSearchTextChange: (text: string) => void;
}

interface Suggestion {
  type: 'tag' | 'author' | 'book';
  value: string;
  label: string;
}

export function FilterBar({ 
  allTags, 
  allAuthors,
  allBooks,
  filters, 
  onFiltersChange, 
  searchText, 
  onSearchTextChange 
}: FilterBarProps) {
  const [inputValue, setInputValue] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Generate suggestions based on input
  const suggestions = useMemo(() => {
    if (!inputValue.trim()) return [];

    const query = inputValue.toLowerCase();
    const results: Suggestion[] = [];

    // Filter out already selected items
    const selectedValues = new Set(filters.map(f => `${f.type}:${f.value}`));

    // Add matching tags
    allTags.forEach(tag => {
      if (tag.toLowerCase().includes(query) && !selectedValues.has(`tag:${tag}`)) {
        results.push({ type: 'tag', value: tag, label: tag });
      }
    });

    // Add matching authors
    allAuthors.forEach(author => {
      if (author.toLowerCase().includes(query) && !selectedValues.has(`author:${author}`)) {
        results.push({ type: 'author', value: author, label: author });
      }
    });

    // Add matching books
    allBooks.forEach(book => {
      if (book.toLowerCase().includes(query) && !selectedValues.has(`book:${book}`)) {
        results.push({ type: 'book', value: book, label: book });
      }
    });

    return results;
  }, [inputValue, allTags, allAuthors, allBooks, filters]);

  // Group suggestions by type
  const groupedSuggestions = useMemo(() => {
    const groups = {
      tag: suggestions.filter(s => s.type === 'tag'),
      author: suggestions.filter(s => s.type === 'author'),
      book: suggestions.filter(s => s.type === 'book')
    };
    return groups;
  }, [suggestions]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (value: string) => {
    setInputValue(value);
    onSearchTextChange(value);
    setShowDropdown(true);
  };

  const handleSelectSuggestion = (suggestion: Suggestion) => {
    const newFilter: Filter = {
      type: suggestion.type,
      value: suggestion.value
    };
    onFiltersChange([...filters, newFilter]);
    setInputValue('');
    onSearchTextChange('');
    setShowDropdown(false);
  };

  const handleRemoveFilter = (index: number) => {
    const newFilters = filters.filter((_, i) => i !== index);
    onFiltersChange(newFilters);
  };

  const getFilterIcon = (type: Filter['type']) => {
    switch (type) {
      case 'tag':
        return <Tag className="w-3 h-3" />;
      case 'author':
        return <User className="w-3 h-3" />;
      case 'book':
        return <Book className="w-3 h-3" />;
    }
  };

  const getFilterLabel = (type: Filter['type']) => {
    switch (type) {
      case 'tag':
        return 'Tema';
      case 'author':
        return 'Autor';
      case 'book':
        return 'Libro';
    }
  };

  return (
    <div className="space-y-3">
      {/* Search/Filter Input */}
      <div className="relative" ref={dropdownRef}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Buscar o filtrar..."
          value={inputValue}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setShowDropdown(true)}
          className="pl-10"
        />

        {/* Dropdown with suggestions */}
        {showDropdown && suggestions.length > 0 && (
          <div className="absolute z-20 w-full mt-1 bg-background border rounded-md shadow-lg max-h-80 overflow-y-auto">
            {groupedSuggestions.tag.length > 0 && (
              <div>
                <div className="px-3 py-2 text-xs font-medium text-muted-foreground bg-muted/50 sticky top-0">
                  TEMAS
                </div>
                {groupedSuggestions.tag.map((suggestion, idx) => (
                  <button
                    key={`tag-${idx}`}
                    onClick={() => handleSelectSuggestion(suggestion)}
                    className="w-full text-left px-3 py-2 hover:bg-accent transition-colors flex items-center gap-2 text-sm"
                  >
                    <Tag className="w-4 h-4 text-muted-foreground" />
                    {suggestion.label}
                  </button>
                ))}
              </div>
            )}

            {groupedSuggestions.author.length > 0 && (
              <div>
                <div className="px-3 py-2 text-xs font-medium text-muted-foreground bg-muted/50 sticky top-0">
                  AUTORES
                </div>
                {groupedSuggestions.author.map((suggestion, idx) => (
                  <button
                    key={`author-${idx}`}
                    onClick={() => handleSelectSuggestion(suggestion)}
                    className="w-full text-left px-3 py-2 hover:bg-accent transition-colors flex items-center gap-2 text-sm"
                  >
                    <User className="w-4 h-4 text-muted-foreground" />
                    {suggestion.label}
                  </button>
                ))}
              </div>
            )}

            {groupedSuggestions.book.length > 0 && (
              <div>
                <div className="px-3 py-2 text-xs font-medium text-muted-foreground bg-muted/50 sticky top-0">
                  LIBROS
                </div>
                {groupedSuggestions.book.map((suggestion, idx) => (
                  <button
                    key={`book-${idx}`}
                    onClick={() => handleSelectSuggestion(suggestion)}
                    className="w-full text-left px-3 py-2 hover:bg-accent transition-colors flex items-center gap-2 text-sm"
                  >
                    <Book className="w-4 h-4 text-muted-foreground" />
                    {suggestion.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Filters as Chips */}
      {filters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.map((filter, index) => (
            <button
              key={`${filter.type}-${filter.value}-${index}`}
              onClick={() => handleRemoveFilter(index)}
              className="bg-primary text-primary-foreground px-3 py-1.5 rounded-full text-sm transition-colors hover:bg-primary/90 flex items-center gap-1.5"
            >
              {getFilterIcon(filter.type)}
              <span className="text-xs opacity-75">{getFilterLabel(filter.type)}:</span>
              <span>{filter.value}</span>
              <X className="w-3 h-3 ml-0.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
