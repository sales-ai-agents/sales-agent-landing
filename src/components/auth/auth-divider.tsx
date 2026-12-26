interface AuthDividerProps {
  label: string;
}

export const AuthDivider = ({ label }: AuthDividerProps) => (
  <div className="flex items-center gap-3">
    <div className="bg-border h-px flex-1" aria-hidden="true" />
    <span className="text-muted-foreground text-xs">{label}</span>
    <div className="bg-border h-px flex-1" aria-hidden="true" />
  </div>
);
