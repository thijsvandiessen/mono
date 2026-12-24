import { getPage } from "@mono/data";
import { formatCloudinaryImage, isOfTypeCloudinaryAsset } from "@mono/data/utils";
import { notFound } from "@mono/next-js";

import { ContentField } from "../contentField/index.js";
import { Header } from "../header/index.js";
import { PageContent } from "../pageContent/index.js";
import { Concerts, type ConcertsProps } from "./concerts.jsx";

interface Props extends ConcertsProps {
  /** Slug of the CMS page that holds the header and the content below the list. */
  slug: string;
}

/** A CMS page with a list of concerts between its header and the rest of its content. */
export const ConcertListPage = async ({ slug, ...concertsProps }: Props) => {
  const { data: pageData, error } = await getPage({ slug });
  // Next.js would cache the list without its header over the last good page.
  if (!pageData && error) throw new Error(`Loading page ${slug} failed`, { cause: error });

  if (concertsProps.concerts.length === 0 && !pageData) return notFound();

  const [header, ...content] = pageData?.content ?? [];

  return (
    <>
      {header?.__typename === "HeaderRecord" && (
        <Header
          body={<ContentField data={header.body} />}
          cover={formatCloudinaryImage(
            isOfTypeCloudinaryAsset(header.cover) ? header.cover : undefined,
          )}
          title={pageData?.title ?? undefined}
        />
      )}
      <Concerts {...concertsProps} />
      {content.length > 0 && (
        <PageContent pageTitle={pageData?.title ?? undefined} items={content} />
      )}
    </>
  );
};
