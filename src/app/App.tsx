import { useState, useEffect, useMemo } from 'react';
import { QuoteForm, Quote } from './components/QuoteForm';
import { QuoteCard } from './components/QuoteCard';
import { FilterBar, Filter } from './components/FilterBar';
import { Button } from './components/ui/button';
import { Plus, BookMarked, Inbox } from 'lucide-react';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState<Filter[]>([]);
  const [searchText, setSearchText] = useState('');

  // Load quotes from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('quotes');
    if (stored) {
      try {
        setQuotes(JSON.parse(stored));
      } catch (error) {
        console.error('Error loading quotes:', error);
      }
    }
  }, []);

  // Save quotes to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('quotes', JSON.stringify(quotes));
  }, [quotes]);

  const handleSaveQuote = (quoteData: Omit<Quote, 'id' | 'date'>) => {
    const newQuote: Quote = {
      ...quoteData,
      id: Date.now().toString(),
      date: new Date().toISOString()
    };
    setQuotes([newQuote, ...quotes]);
    setShowForm(false);
    toast.success('Cita guardada exitosamente');
  };

  // Get all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    quotes.forEach(quote => {
      quote.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [quotes]);

  // Get all unique authors
  const allAuthors = useMemo(() => {
    const authorSet = new Set<string>();
    quotes.forEach(quote => {
      authorSet.add(quote.author);
    });
    return Array.from(authorSet).sort();
  }, [quotes]);

  // Get all unique books/titles
  const allBooks = useMemo(() => {
    const bookSet = new Set<string>();
    quotes.forEach(quote => {
      bookSet.add(quote.title);
    });
    return Array.from(bookSet).sort();
  }, [quotes]);

  // Filter quotes based on filters and search text
  const filteredQuotes = useMemo(() => {
    return quotes.filter(quote => {
      // Filter by text search (always active if there's text)
      if (searchText.trim()) {
        const query = searchText.toLowerCase();
        const matchesText = 
          quote.text.toLowerCase().includes(query) ||
          quote.author.toLowerCase().includes(query) ||
          quote.title.toLowerCase().includes(query) ||
          quote.tags.some(tag => tag.toLowerCase().includes(query));
        
        if (!matchesText) return false;
      }

      // Filter by chips
      if (filters.length > 0) {
        const tagFilters = filters.filter(f => f.type === 'tag');
        const authorFilters = filters.filter(f => f.type === 'author');
        const bookFilters = filters.filter(f => f.type === 'book');

        // Check tags
        if (tagFilters.length > 0) {
          const hasMatchingTag = tagFilters.some(filter => 
            quote.tags.includes(filter.value)
          );
          if (!hasMatchingTag) return false;
        }

        // Check authors
        if (authorFilters.length > 0) {
          const hasMatchingAuthor = authorFilters.some(filter => 
            quote.author === filter.value
          );
          if (!hasMatchingAuthor) return false;
        }

        // Check books
        if (bookFilters.length > 0) {
          const hasMatchingBook = bookFilters.some(filter => 
            quote.title === filter.value
          );
          if (!hasMatchingBook) return false;
        }
      }

      return true;
    });
  }, [quotes, filters, searchText]);

  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookMarked className="w-6 h-6 text-primary" />
              <h1 className="text-xl">Mis Citas</h1>
            </div>
            <Button
              onClick={() => setShowForm(!showForm)}
              size="sm"
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Nueva Cita
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pb-6">
        {/* Form */}
        {showForm && (
          <div className="my-4 bg-card rounded-lg border shadow-sm">
            <div className="border-b px-4 py-3">
              <h2 className="text-lg">Registrar Nueva Cita</h2>
            </div>
            <QuoteForm
              onSave={handleSaveQuote}
              onCancel={() => setShowForm(false)}
              existingTags={allTags}
            />
          </div>
        )}

        {/* Filter Bar */}
        {quotes.length > 0 && (
          <div className="my-4">
            <FilterBar
              allTags={allTags}
              allAuthors={allAuthors}
              allBooks={allBooks}
              filters={filters}
              onFiltersChange={setFilters}
              searchText={searchText}
              onSearchTextChange={setSearchText}
            />
          </div>
        )}

        {/* Stats */}
        {quotes.length > 0 && (
          <div className="my-4 flex items-center gap-4 text-sm text-muted-foreground">
            <span>{filteredQuotes.length} de {quotes.length} citas</span>
            {(filters.length > 0 || searchText.trim()) && (
              <button
                onClick={() => {
                  setFilters([]);
                  setSearchText('');
                }}
                className="text-primary hover:underline"
              >
                Limpiar todo
              </button>
            )}
          </div>
        )}

        {/* Quotes List */}
        {filteredQuotes.length > 0 ? (
          <div className="space-y-4">
            {filteredQuotes.map(quote => (
              <QuoteCard key={quote.id} quote={quote} />
            ))}
          </div>
        ) : quotes.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Inbox className="w-16 h-16 text-muted-foreground/40 mb-4" />
            <h2 className="text-xl mb-2">No hay citas registradas</h2>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Comienza a construir tu repositorio de conocimiento registrando tu primera cita
            </p>
            <Button onClick={() => setShowForm(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Registrar Primera Cita
            </Button>
          </div>
        ) : (
          /* No Results */
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Inbox className="w-16 h-16 text-muted-foreground/40 mb-4" />
            <h2 className="text-xl mb-2">No se encontraron resultados</h2>
            <p className="text-muted-foreground mb-6">
              Intenta ajustar los filtros o la búsqueda
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setFilters([]);
                setSearchText('');
              }}
            >
              Limpiar todo
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}