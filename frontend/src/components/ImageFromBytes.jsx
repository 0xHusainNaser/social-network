import { useEffect, useState } from "react";

export const ImageFromBytes = ({ bytes, cName, alt = "Post Image", onLoad=()=>{} }) => {
  const [imageUrl, setImageUrl] = useState(null);

  useEffect(() => {
    if (!bytes) return;

    const url = URL.createObjectURL(bytes);
    setImageUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [bytes]);

  if (!imageUrl) return null;
  return <img onClick={(e) => e.stopPropagation()} loading="lazy" className={cName} src={imageUrl} onLoad={onLoad}/>;
};
