import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import type { GeneralInfoFragment } from "../../generated/graphql.js";
import { navigationFormatter } from "./navigation.js";

describe("navigationFormatter", () => {
  it("should format navigation data", () => {
    const input: GeneralInfoFragment = {
      id: "1",
      title: "main",
      menu: [
        {
          id: "2",
          label: "contact",
          link: {
            __typename: "PageRecord",
            _createdAt: "",
            _updatedAt: "",
            _firstPublishedAt: "",
            _publishedAt: "",
            id: "p1",
            slug: "contact",
            title: "contact",
          },
        },
        {
          id: "3",
          label: "submenu",
          menu: [
            {
              id: "4",
              label: "child",
              link: {
                __typename: "PageRecord",
                _createdAt: "",
                _updatedAt: "",
                _firstPublishedAt: "",
                _publishedAt: "",
                id: "p2",
                slug: "child",
                title: "child",
              },
            },
          ],
        },
      ],
    };

    expect(navigationFormatter(input)).toEqual({
      id: "1",
      title: "main",
      menu: [
        { id: "2", label: "contact", slug: "contact" },
        {
          id: "3",
          label: "submenu",
          items: [{ id: "4", label: "child", slug: "child" }],
        },
      ],
    });
  });

  it("throws when a menu item is missing a slug", () => {
    const input = {
      id: "1",
      title: "main",
      menu: [
        {
          id: "2",
          label: "contact",
          link: {
            __typename: "PageRecord",
            _createdAt: "",
            _updatedAt: "",
            _firstPublishedAt: "",
            _publishedAt: "",
            id: "p1",
            title: "homepage",
          },
        },
      ],
    };

    expect(() => navigationFormatter(input as GeneralInfoFragment)).toThrow(ZodError);
  });

  it("throws when a submenu is missing a label", () => {
    const input: GeneralInfoFragment = {
      id: "1",
      title: "main",
      menu: [
        {
          id: "3",
          label: null,
          menu: [
            {
              id: "4",
              label: "child",
              link: {
                __typename: "PageRecord",
                _createdAt: "",
                _updatedAt: "",
                _firstPublishedAt: "",
                _publishedAt: "",
                title: "child",
                id: "p2",
                slug: "child",
              },
            },
          ],
        },
      ],
    };

    expect(() => navigationFormatter(input)).toThrowError(ZodError);
  });
});
