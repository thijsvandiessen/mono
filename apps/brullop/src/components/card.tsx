import styles from "./card.module.scss";

interface Props {
  children?: React.ReactNode;
  title: string;
  url: string;
}

export const Card: React.FC<Props> = ({ children, title, url }) => {
  return (
    <article className={styles.card}>
      <h2 className={styles.card__title}>
        <a href={url} className={styles.card__link}>
          {title}
        </a>
      </h2>

      <div className={styles.card__content}>{children}</div>
      <div className={styles.card__gradient} />
    </article>
  );
};
