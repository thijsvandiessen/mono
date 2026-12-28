interface Props {
  message: string;
}

export const InfoMessage: React.FC<Props> = ({ message }) => {
  return (
    <div>
      <p>{message}</p>
    </div>
  );
};
