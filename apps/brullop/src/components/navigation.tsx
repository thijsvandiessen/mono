import Link from "next/link";

import styles from "./navigation.module.scss";

export const Navigation = () => {
  return (
    <nav className={styles.navigation}>
      <p>
        <Link href="/">Onze bruiloft</Link>
      </p>
    </nav>
  );
};
