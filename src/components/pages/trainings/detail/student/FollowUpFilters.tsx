import { ListSearchBar } from "@/components/site";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FollowUpFilterOption<Value extends string> {
  value: Value;
  label: string;
}

interface FollowUpFiltersProps<Value extends string> {
  query: string;
  status: Value;
  placeholder: string;
  statusLabel: string;
  statusOptions: FollowUpFilterOption<Value>[];
  onQueryChange: (query: string) => void;
  onSearch: () => void;
  onStatusChange: (status: Value) => void;
}

export function FollowUpFilters<Value extends string>({
  query,
  status,
  placeholder,
  statusLabel,
  statusOptions,
  onQueryChange,
  onSearch,
  onStatusChange,
}: FollowUpFiltersProps<Value>) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row">
      <ListSearchBar
        value={query}
        placeholder={placeholder}
        onChange={onQueryChange}
        onSearch={onSearch}
        className="sm:flex-1"
      />
      <Select
        value={status}
        onValueChange={(value) => {
          const option = statusOptions.find((item) => item.value === value);
          if (option) onStatusChange(option.value);
        }}
      >
        <SelectTrigger aria-label={statusLabel} className="sm:w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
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
