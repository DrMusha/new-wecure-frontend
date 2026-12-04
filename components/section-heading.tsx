import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
  as?: "h1" | "h2";
};

export function SectionHeading({ eyebrow, title, description, className, as: Heading = "h2" }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Heading className={cn("text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl", eyebrow && "mt-2")}>
        {title}
      </Heading>
      {description ? (
        <p className="mt-2 text-sm leading-6 text-ink-700 sm:text-base sm:leading-7">
          {description}
        </p>
      ) : null}
    </div>
  );
}
