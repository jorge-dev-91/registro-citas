import { Quote } from './QuoteForm';
import { Book, Calendar, Hash, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from './ui/card';
import { useState } from 'react';

interface QuoteCardProps {
  quote: Quote;
}

export function QuoteCard({ quote }: QuoteCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <Card 
      className="p-3 space-y-2 cursor-pointer transition-all hover:shadow-md"
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <blockquote className="text-base italic">
        "{quote.text}"
      </blockquote>
      
      {/* Tags - Always visible */}
      {quote.tags.length > 0 && (
        <div className="flex items-start gap-2">
          <Hash className="w-4 h-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
          <div className="flex flex-wrap gap-1.5">
            {quote.tags.map((tag) => (
              <span
                key={tag}
                className="bg-primary/10 text-primary px-2 py-0.5 rounded-md text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Expandable details */}
      {isExpanded && (
        <div className="space-y-2 text-sm text-muted-foreground pt-2 border-t">
          <div className="flex items-start gap-2">
            <Book className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-foreground">{quote.author}</p>
              <p>{quote.title}</p>
            </div>
          </div>
          
          {quote.page && (
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 flex-shrink-0" />
              <span>Página {quote.page}</span>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 flex-shrink-0" />
            <span>{formatDate(quote.date)}</span>
          </div>
        </div>
      )}

      {/* Expand/Collapse indicator */}
      <div className="flex justify-center -mt-5">
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </div>
    </Card>
  );
}