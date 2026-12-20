import { ButtonLink, pageSheetClass, TextLink } from "@/components/paper";

/** The 404 page body. Inside the app layout it sits under the shared header; the root not-found adds its own. */
export function NotFoundContent() {
  return (
    <div className={`${pageSheetClass} max-w-[720px]`}>
      <h1 className="font-head text-[36px] font-bold leading-[1.15] sm:text-[44px]">This page is not here.</h1>
      <p className="mt-4 max-w-[62ch] text-lg leading-[1.55]">
        The link may be old or mistyped. Every lesson is listed on the chapters page.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <ButtonLink href="/chapters">Go to the chapters</ButtonLink>
        <TextLink href="/">Back to the start</TextLink>
      </div>
    </div>
  );
}
