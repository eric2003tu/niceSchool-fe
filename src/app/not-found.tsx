import { ButtonLink } from "@/components/school/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-ink text-white">
      <div className="scarf" aria-hidden="true" />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-16">
        <p className="text-lg text-white/75">Error 404</p>
        <h1 className="heading mt-2 text-4xl md:text-6xl">Page not found</h1>
        <p className="mt-4 max-w-md text-lg text-white/80">
          The address may be mistyped, or the page was removed.
        </p>
        <div className="mt-8">
          <ButtonLink href="/" size="lg">
            Go to the home page
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
