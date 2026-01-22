interface Props {
  type?: "submit" | "reset" | "button";
  heading: string;
  func?: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}

const OnClickBtn = ({ func, heading, type = "button" }: Props) => {
  return (
    <>
      <button
        type={type}
        onClick={func}
        className="mt-3 mx-3 active:scale-95 hover:opacity-80 transition duration-300"
      >
        {heading}
      </button>
    </>
  );
};

export default OnClickBtn;
