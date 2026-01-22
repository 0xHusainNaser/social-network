import { useState } from "react";
import { Link } from "react-router-dom";

interface Props {
  classes?: string;
  path: string;
  heading: string;
  search?:string
}

const LinkButton = ({ path, heading, classes = "", search=""}: Props) => {
  const [isPressing, setIsPressing] = useState(false);
  classes += " cta-link"
  classes += isPressing ? " scale-95" : " scale-100"

  path += search
  
  return (
    <>
      <Link
        className={classes}
        to={path}
        onMouseDown={() => setIsPressing(true)}
        onMouseUp={() => setIsPressing(false)}
        onMouseLeave={() => setIsPressing(false)}
        
      >
        {heading}
      </Link>
    </>
  );
};

export default LinkButton;
