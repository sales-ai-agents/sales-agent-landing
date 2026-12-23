import { useTranslations } from "next-intl";
import { Badge, Card } from "@/components/ui";
import { CallResultIcon } from "@/components/dashboard/call-result-icon";
import { cn } from "@/lib/utils";
import { CALL_RESULT_VISUALS } from "@dashboard/call-result";
import type { CallResult } from "@dashboard/types";

interface CallResultCardProps {
  result: CallResult;
}

const HIGHLIGHTED_FIELD_KEYS: ReadonlySet<string> = new Set(["open_questions"]);
const EMPHASIZED_FIELD_KEYS: ReadonlySet<string> = new Set(["when"]);

export const CallResultCard = ({ result }: CallResultCardProps) => {
  const t = useTranslations("callLogs.resultCard");
  const tResults = useTranslations("callResults");
  const { labelKey } = CALL_RESULT_VISUALS[result.type];

  return (
    <Card role="region" aria-labelledby="call-result-title" className="p-6">
      <div className="flex flex-wrap items-center gap-3">
        <CallResultIcon type={result.type} className="h-10 w-10" />
        <span className="text-primary text-sm font-medium">{tResults(`types.${labelKey}`)}</span>
        {result.action_required && <Badge variant="warning">{tResults("actionRequired")}</Badge>}
      </div>

      <h2 id="call-result-title" className="font-heading mt-4 text-2xl leading-snug">
        {result.title}
      </h2>

      {result.fields.length > 0 && (
        <dl className="border-border mt-5 divide-y border-y">
          {result.fields.map((field, index) => (
            <div
              key={`${field.key}-${index}`}
              className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4"
            >
              <dt className="text-muted-foreground text-sm">{field.label}</dt>
              <dd
                className={cn(
                  "text-sm whitespace-pre-wrap",
                  EMPHASIZED_FIELD_KEYS.has(field.key) && "font-semibold",
                  HIGHLIGHTED_FIELD_KEYS.has(field.key) && "text-warning font-semibold"
                )}
              >
                {field.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {result.summary && (
        <div className="mt-5 space-y-1.5">
          <h3 className="text-sm font-semibold">{t("summary")}</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">{result.summary}</p>
        </div>
      )}
    </Card>
  );
};
