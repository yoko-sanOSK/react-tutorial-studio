import { cn } from "@/lib/utils";

type CodeBlockProps = {
  code: string;
  caption?: string;
  className?: string;
};

/** ガイド内に参考コードを載せるための表示専用ブロック。 */
export function CodeBlock({ code, caption, className }: CodeBlockProps) {
  return (
    <figure className={cn("overflow-hidden rounded-lg border", className)}>
      {caption ? (
        <figcaption className="border-b bg-muted/60 px-3 py-1.5 text-xs font-medium text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
      <pre className="overflow-x-auto bg-muted/25 p-3">
        <code className="font-mono text-xs leading-relaxed">
          {code.trimEnd()}
        </code>
      </pre>
    </figure>
  );
}
