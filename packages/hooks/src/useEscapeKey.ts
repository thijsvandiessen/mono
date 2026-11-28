import { useEffect } from "react";

export const useEscapeKey = (callback: () => void) => {
  useEffect(() => {
    function checkKeyPress(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      callback();
    }
    globalThis.document.addEventListener("keydown", checkKeyPress);
    return () => globalThis.document.removeEventListener("keydown", checkKeyPress);
  }, [callback]);
};
