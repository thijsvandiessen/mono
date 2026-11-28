import { slugFormatter } from "@mono/utils";

import type { GetPagesQuery } from "../generated/graphql.js";
import type { PageLink } from "../types/pageLink.js";
import { pageLinkArraySchema } from "./schemas.js";

export const pageUrlFormatter = (pages: GetPagesQuery["allPages"]) =>
  pageLinkArraySchema.parse(
    pages.reduce((prev: PageLink[], currentValue) => {
      if (!currentValue.slug) return prev;
      if (!currentValue.title) return prev;

      prev.push({
        title: currentValue.title,
        url: slugFormatter({ slug: currentValue.slug }),
        updatedAt: new Date(currentValue._updatedAt),
      });

      return prev;
    }, []),
  );
