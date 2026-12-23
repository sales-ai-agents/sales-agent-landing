import { Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge, Button } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import type { ContactTagCount } from "@dashboard/types";

interface TagFilterBarProps {
  totalContacts: number;
  tags: ContactTagCount[];
  draftTags: string[];
  activeTag: string | null;
  onSelect: (tag: string | null) => void;
  onCreate: () => void;
  onDelete: (tag: string) => void;
}

interface TagFilterButtonProps {
  label: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
  onDelete: () => void;
}

const TagFilterButton = ({ label, count, isActive, onClick, onDelete }: TagFilterButtonProps) => {
  const t = useTranslations("contacts.tagFilter");
  const format = useFormatters();
  return (
    <div className="flex items-center">
      <Button
        type="button"
        variant={isActive ? "default" : "outline"}
        size="sm"
        aria-pressed={isActive}
        onClick={onClick}
        className="rounded-r-none border-r-0"
      >
        {label} <b className="tabular-nums">{format.number(count)}</b>
      </Button>
      <Button
        type="button"
        variant={isActive ? "default" : "outline"}
        size="sm"
        aria-label={t("deleteTag", { tag: label })}
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="rounded-l-none px-2"
      >
        <X className="size-3" aria-hidden="true" />
      </Button>
    </div>
  );
};

export const TagFilterBar = ({
  totalContacts,
  tags,
  draftTags,
  activeTag,
  onSelect,
  onCreate,
  onDelete,
}: TagFilterBarProps) => {
  const t = useTranslations("contacts");
  const format = useFormatters();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant={!activeTag ? "default" : "outline"}
        size="sm"
        aria-pressed={!activeTag}
        onClick={() => onSelect(null)}
      >
        {t("tagFilter.allContacts")} <b className="tabular-nums">{format.number(totalContacts)}</b>
      </Button>
      {tags.map(({ tag, count }) => (
        <TagFilterButton
          key={tag}
          label={tag}
          count={count}
          isActive={activeTag === tag}
          onClick={() => onSelect(activeTag === tag ? null : tag)}
          onDelete={() => onDelete(tag)}
        />
      ))}
      {draftTags.map((tag) => (
        <Badge
          key={tag}
          variant="outline"
          className="h-9 px-4 text-sm"
          title={t("tagFilter.draftHint")}
        >
          {tag} <b>0</b>
        </Badge>
      ))}
      <Button type="button" variant="secondary" size="sm" onClick={onCreate}>
        <Plus aria-hidden="true" />
        {t("actions.createTag")}
      </Button>
    </div>
  );
};
