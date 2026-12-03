import { AccessSectionCard } from "./AccessSectionCard";
import { getAccessSections } from "./sections";
import type { AccessSectionCapabilities } from "./types";

export function AccessPermissions({ capabilities }: { capabilities: AccessSectionCapabilities }) {
  const sections = getAccessSections(capabilities);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {sections.map((section) => (
        <AccessSectionCard key={section.title} section={section} />
      ))}
    </div>
  );
}
