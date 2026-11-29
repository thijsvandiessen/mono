import { getPagesMeta } from "@mono/data";
import { useEffect, useState } from "react";

export const usePagesMeta = () => {
  const [numberOfPages, setNumberOfPages] = useState<number | undefined>();

  useEffect(() => {
    async function getData() {
      const { data } = await getPagesMeta();
      if (!data?.count) return;
      setNumberOfPages(data.count);
    }
    void getData();
  }, []);

  return { numberOfPages };
};
