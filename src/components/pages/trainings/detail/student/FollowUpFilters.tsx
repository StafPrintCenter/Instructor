import { ListSearchBar } from "@/components/site";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FollowUpFilterOption {
  value: string;
  label: string;
}

interface FollowUpFiltersProps {
  query: string;
  status: string;
  placeholder: string;
  statusLabel: string;
  statusOptions: FollowUpFilterOption[];
  onQueryChange: (query: string) => void;
  onSearch: () => void;
  onStatusChange: (status: string) => void;
}

export function FollowUpFilters({
  query,
  status,
  placeholder,
  statusLabel,
  statusOptions,
  onQueryChange,
  onSearch,
  onStatusChange,
}: FollowUpFiltersProps) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row">
      <ListSearchBar
        value={query}
        placeholder={placeholder}
        onChange={onQueryChange}
        onSearch={onSearch}
        className="sm:flex-1"
      />
      <Select value={status} onValueChange={onStatusChange}>
        <SelectTrigger aria-label={statusLabel} className="sm:w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tous les statuts</SelectItem>
          {statusOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
