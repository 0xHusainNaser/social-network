import React, { useEffect, useState } from "react";
import styled from "styled-components";
import "./css/notify.css";
import icon from "../assets/icons/mail.svg";
import { FetchMessageData } from "../utils/helpers";
import { useNavigate } from "react-router-dom";

const Notify = ({ message = {}, setter = () => {} }) => {
  const navigate = useNavigate();
  const [data, setData] = useState({});
  useEffect(() => {
    const asyncEffect = async () => {
      const temp = await FetchMessageData(message);
      console.log("length:", temp.message.length, temp.message);

      if (temp.message.length > 32) {
        temp.message = temp.message.slice(0, 30) + "...";
      }
      setData(temp);
    };

    asyncEffect();
    const timer = setTimeout(() => {
      selfDelete();
    }, 7000);

    return () => clearTimeout(timer);
  }, []);

  const selfDelete = () => {
    setter((messages) =>
      messages.filter(
        (msg) =>
          `${message.category}_${message.objectId}` !=
          `${msg.category}_${msg.objectId}`,
      ),
    );
  };

  if (!data.message) {
    return null;
  }

  return (
    <div
      className="warning"
      onDoubleClick={() => {
        navigate(data.url);
        selfDelete()
      }}
    >
      <img className="warning__icon" src={icon} />
      <div>
        <div className="warning__title">{data.username}</div>
        <div className="warning__body">{data.message}</div>
      </div>
      <div
        className="warning__close"
        onClick={selfDelete}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={20}
          viewBox="0 0 20 20"
          height={20}
        >
          <path
            fill="#393a37"
            d="m15.8333 5.34166-1.175-1.175-4.6583 4.65834-4.65833-4.65834-1.175 1.175 4.65833 4.65834-4.65833 4.6583 1.175 1.175 4.65833-4.6583 4.6583 4.6583 1.175-1.175-4.6583-4.6583z"
          />
        </svg>
      </div>
    </div>
  );
};

export default Notify;
