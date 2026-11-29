import type { DocumentFragment } from "@mono/data";
import { formatCloudinaryDocument, isOfTypeCloudinaryAsset } from "@mono/data/utils";
import { formatBytes } from "@mono/utils";
import classNames from "classnames";
import { useTranslations } from "next-intl";

import { Button } from "../button/index.js";
import { ArrowDown } from "../icons/index.js";

import styles from "./styles.module.scss";

interface Props {
  record: DocumentFragment;
}

export const DocumentBlock = ({ record }: Props) => {
  const t = useTranslations("DocumentBlock");
  const asset = formatCloudinaryDocument(
    isOfTypeCloudinaryAsset(record.document) ? record.document : undefined,
  );
  if (!asset) return null;

  return (
    <p className={styles.root}>
      <span className={classNames(styles.title, "h4")}>
        {t("title")}
        {/* TODO: the name of the document */}
      </span>
      <span className={styles.download}>
        <Button
          href={asset.url}
          leftIcon={<ArrowDown />}
          suffix={asset.bytes ? `(${formatBytes(asset.bytes, 0)})` : ""}
        >
          {t("download")}
        </Button>
      </span>
    </p>
  );
};
