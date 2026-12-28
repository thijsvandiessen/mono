import { getPage } from "@mono/data";
import { notFound } from "@mono/next-js";

import { PageContent } from "../pageContent/index.js";

export interface Props {
  slug: string;
}

export const DefaultPage = async ({ slug }: Props) => {
  const { data, error } = await getPage({ slug });
  // Not a 404 when the CMS can't be reached: Next.js would cache it over the last good page.
  if (!data && error) throw new Error(`Loading page ${slug} failed`, { cause: error });
  if (!data) return notFound();

  return (
    <article>
      <PageContent items={data.content} pageTitle={data.title ?? undefined} />
    </article>
  );
};
