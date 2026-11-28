import type { CallToActionFragment, ConcertLinkFragment, PageLinkFragment } from "@mono/data";
import { slugFormatter } from "@mono/utils";

import { Button } from "../button/index.js";
import { isOfType } from "../contentField/isOfType.js";
import { ArrowRight } from "../icons/index.js";

interface Props {
  record: CallToActionFragment;
}

export const CallToAction = ({ record }: Props) => {
  const { pageLink, externalUrl, label, variant } = record;
  const primary = variant === "primary" ? variant : undefined;
  const secondary = variant === "secondary" ? variant : undefined;
  const tertiary = variant === "tertiary" ? variant : undefined;

  if (!pageLink) {
    return (
      <Button
        href={externalUrl ?? "#"}
        target="_blank"
        rel="noopener noreferrer"
        rightIcon={<ArrowRight />}
        variant={primary || secondary || tertiary}
      >
        {label}
      </Button>
    );
  }

  const { slug } = pageLink;
  if (!slug) return null;

  if (isOfType<PageLinkFragment>(pageLink, "PageRecord")) {
    return (
      <Button
        href={slugFormatter({ slug })}
        rightIcon={<ArrowRight />}
        variant={primary || secondary || tertiary}
      >
        {label}
      </Button>
    );
  }

  if (isOfType<ConcertLinkFragment>(pageLink, "ConcertRecord")) {
    return (
      <Button
        href={slugFormatter({
          slug,
          prefix: "/concerten",
        })}
        rightIcon={<ArrowRight />}
        variant={primary || secondary || tertiary}
      >
        {label}
      </Button>
    );
  }

  return null;
};
