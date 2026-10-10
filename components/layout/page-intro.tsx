import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/ui/section-heading";

type PageIntroProps = {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
};

export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: PageIntroProps) {
  return (
    <section className="border-b border-border">
      <Container className="flex flex-col gap-8 py-16 sm:py-20">
        <SectionHeading
          as="h1"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        {children}
      </Container>
    </section>
  );
}
