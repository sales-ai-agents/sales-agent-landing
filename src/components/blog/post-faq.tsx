import type { FaqEntry } from "@/content/blog/types";

interface PostFaqProps {
  items: readonly FaqEntry[];
}

export function PostFaq({ items }: PostFaqProps) {
  return (
    <div className="post-faq">
      {items.map((item) => (
        <div key={item.question} className="post-faq-item">
          <h3>{item.question}</h3>
          <p>{item.answer}</p>
        </div>
      ))}
    </div>
  );
}
