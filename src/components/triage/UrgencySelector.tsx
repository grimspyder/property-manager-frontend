import type { Priority } from '../../types/triage';

interface UrgencySelectorProps {
  value?: Priority;
  onChange?: (priority: Priority) => void;
  disabled?: boolean;
}

const urgencyLevels: { value: Priority; label: string; color: string; description: string }[] = [
  { value: 'critical', label: 'Critical', color: 'bg-red-600', description: 'Immediate threat to safety or property' },
  { value: 'high', label: 'High', color: 'bg-orange-500', description: 'Urgent, needs attention within 24h' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-500', description: 'Important, schedule within a week' },
  { value: 'low', label: 'Low', color: 'bg-green-500', description: 'Can wait, routine maintenance' },
];

export function UrgencySelector({ value, onChange, disabled = false }: UrgencySelectorProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Urgency Level</label>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {urgencyLevels.map((level) => (
          <button
            key={level.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange?.(level.value)}
            className={`
              relative p-3 rounded-lg border-2 text-left transition-all
              ${value === level.value 
                ? 'border-primary bg-primary/5' 
                : 'border-border hover:border-primary/30'}
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${level.color}`} />
              <span className="font-medium text-sm">{level.label}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {level.description}
            </p>
            {value === level.value && (
              <div className="absolute top-2 right-2 text-primary">✓</div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
