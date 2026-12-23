import { ar } from "@/content/dictionaries/ar";
import { en } from "@/content/dictionaries/en";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

/**
 * not-found.tsx receives no params, so it cannot know which locale the visitor
 * was on. It shows both — which is honest on a bilingual site and avoids
 * guessing wrong.
 */
export default function LocaleNotFound() {
  return (
    <Container size="narrow">
      <div className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="gold-text text-6xl font-bold" dir="ltr">
          404
        </p>

        <h1 className="mt-6 text-2xl font-bold text-navy-900 sm:text-3xl">
          {ar.notFound.title}
        </h1>
        <p className="mt-3 text-base text-muted">{ar.notFound.body}</p>

        <p className="mt-6 text-sm text-muted/80" lang="en" dir="ltr">
          {en.notFound.title} — {en.notFound.body}
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button href="/ar" variant="gold">
            {ar.actions.backHome}
          </Button>
          <Button href="/en" variant="outline" className="font-sans" >
            <span lang="en" dir="ltr">
              {en.actions.backHome}
            </span>
          </Button>
        </div>
      </div>
    </Container>
  );
}
