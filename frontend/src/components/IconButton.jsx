import React from "react";
import '../pages/css/Home.css'


const IconButton = ({
  id,
  alt = "icon-btn",
  icon = "../assets/icons/img-upload.svg",
  hook = () => {},
  classes = ''
}) => {
  classes = "upload-icon " + classes 
  return (
    <>
      <label htmlFor={id}>
        <img src={icon} alt={alt} className={classes}/>
      </label>
      <input
        type="button"
        id={id}
        style={{ display: "none" }}
        name={id}
        onClick={(e) => hook(e)}
      />
    </>
  );
};

export default IconButton;
