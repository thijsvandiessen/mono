import { type TypedDocumentNode, gql } from "@urql/core";

import type { GetConcertsMetaQuery, GetConcertsMetaQueryVariables } from "../generated/graphql.js";

export const GET_CONCERTS_META: TypedDocumentNode<
  GetConcertsMetaQuery,
  GetConcertsMetaQueryVariables
> = gql`
  query getConcertsMeta {
    _allConcertsMeta {
      count
    }
  }
`;
