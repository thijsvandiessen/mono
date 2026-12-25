import { ConcertRegisterItem } from "@mono/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";

type ConcertData = ComponentProps<typeof ConcertRegisterItem>["data"];
type ConcertLocation = ConcertData["locations"][number];

const location: ConcertLocation = {
  id: "amstelkerk",
  title: "Amstelkerk",
  address: "Amstelveld 10, Amsterdam",
  lat: 52.3635,
  lng: 4.8975,
  startTime: "2027-03-14T20:15:00+01:00",
  ticketLink: "https://example.com/tickets",
};

const concert: ConcertData = {
  id: "lundi-bleu-amstelkerk",
  title: "Lundi Bleu speelt Franse kamermuziek",
  image: undefined,
  locations: [location],
  url: "/concerten/lundi-bleu-amstelkerk",
  content: [],
};

const meta: Meta<typeof ConcertRegisterItem> = {
  title: "Components/ConcertRegisterItem",
  component: ConcertRegisterItem,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  args: { now: new Date("2027-01-01T12:00:00Z") },
} satisfies Meta<typeof ConcertRegisterItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { data: concert },
};

export const MultipleDates: Story = {
  args: {
    data: {
      ...concert,
      locations: [
        location,
        {
          ...location,
          id: "waalse-kerk",
          title: "Waalse Kerk",
          startTime: "2027-04-02T15:00:00+02:00",
        },
      ],
    },
  },
};

export const DateToFollow: Story = {
  args: {
    data: { ...concert, locations: [{ ...location, startTime: null, ticketLink: null }] },
  },
};
