import { useEffect, useState } from "react";

export const ImageFromBytes = ({ bytes, className }) => {
  const [imageUrl, setImageUrl] = useState(null);

  useEffect(() => {
    if (!bytes) return;

    const url = URL.createObjectURL(bytes);
    setImageUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [bytes]);

  if (!imageUrl) return null;
  return <img className={className} src={imageUrl} alt="Post Image" />;
};

