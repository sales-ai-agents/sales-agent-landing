interface ChatSuggestionsProps {
  suggestions: readonly string[];
  onSelect: (suggestion: string) => void;
  isDisabled?: boolean;
}

export const ChatSuggestions = ({
  suggestions,
  onSelect,
  isDisabled = false,
}: ChatSuggestionsProps) => (
  <div className="mt-3 flex flex-wrap gap-2">
    {suggestions.map((suggestion) => (
      <button
        key={suggestion}
        type="button"
        disabled={isDisabled}
        className="bg-muted/50 hover:bg-muted rounded-lg border px-3 py-1.5 text-xs transition-colors disabled:pointer-events-none disabled:opacity-50"
        onClick={() => onSelect(suggestion)}
      >
        {suggestion}
      </button>
    ))}
  </div>
);
