type ButtonType = "button" | "submit";

import styles from "./button.module.scss";

interface Props {
  children: React.ReactNode;
  type: ButtonType;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
}

export const Button: React.FC<Props> = ({ children, type, onClick, disabled = false }) => {
  return (
    <button onClick={onClick} type={type} className={styles.button} disabled={disabled}>
      {children}
    </button>
  );
};
