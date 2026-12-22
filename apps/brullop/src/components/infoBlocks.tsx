import { Blocks } from "../layouts/blocks";
import { Card } from "./card";

export const InfoBlocks = () => {
  return (
    <Blocks columns={3}>
      <Card title="Algemeen" url="/informatie/algemeen" />
      <Card title="Programma" url="/informatie/programma" />
      <Card title="Tijdlijn" url="/informatie/tijdlijn" />
      <Card title="Dresscode" url="/informatie/dresscode" />
      <Card title="Overnachtingen" url="/informatie/overnachtingen" />
      <Card title="Locaties en bereikbaarheid" url="/informatie/locaties-en-bereikbaarheid" />
      <Card title="Reizen naar Bruneck" url="/informatie/reizen-naar-bruneck" />
      <Card title="Op de dag zelf" url="/informatie/op-de-dag-zelf" />
      <Card title="Gastenboek" url="/gastenboek" />
    </Blocks>
  );
};
