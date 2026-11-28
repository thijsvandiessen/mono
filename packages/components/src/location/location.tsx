import { getLocation } from "@mono/data";

import { LocationView } from "./locationView.jsx";

export interface Props {
  id: string;
}

export const Location = async ({ id }: Props) => {
  const { data } = await getLocation({ id });
  if (!data) return null;

  return <LocationView data={data} />;
};
