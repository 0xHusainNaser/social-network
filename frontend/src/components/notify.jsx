import React, { useEffect, useState } from "react";
import styled from "styled-components";
import "./css/notify.css";
import icon from "../assets/icons/mail.svg";
import { FetchMessageData } from "../utils/helpers";
import { useNavigate } from "react-router-dom";
import {MessagesSquare, Users, Calendar }  from "lucide-react";

const Notify = ({ message = {}, setter = () => {} }) => {
  const navigate = useNavigate();
  const [data, setData] = useState({});

  useEffect(() => {
    const asyncEffect = async () => {
      const temp = await FetchMessageData(message);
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
  // group|direct|notify-group|notify-follow|notify-event|control
  const icons = {
    'group': <Users />,
    'direct': <MessagesSquare />,
    'notify-group': <Users />,
    'notify-follow' : <Users />,
    'notify-event': <Calendar />
  }

  if (!data.message) {
    return null;
  }

  return (
    <div
  className="warning"
  onDoubleClick={() => {
    navigate(data.url);
    selfDelete();
  }}
>
  <div className="warning__icon">
    {icons[message.category] || ""}
  </div>

  <div className="warning__content">
    <div className="warning__title">{data.username}</div>
    <div className="warning__body">{data.message}</div>
  </div>

  <button
    className="warning__close"
    onClick={(e) => {
      e.stopPropagation();
      selfDelete();
    }}
  >
    ✕
  </button>
</div>
  );
};

export default Notify;
