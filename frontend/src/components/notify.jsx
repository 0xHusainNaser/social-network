import React, { useEffect, useState } from "react";
import styled from "styled-components";
import "./css/notify.css";
import icon from "../assets/icons/mail.svg";
import { FetchMessage } from "../utils/helpers";

const Notify = ({ message = {}, setter = () => {} }) => {
  const test = async () => {
    return console.log("rfgf", await FetchMessage(message));
  };
  test();
  useEffect(() => {
    const timer = setTimeout(() => {
      setter((messages) =>
        messages.filter(
          (msg) =>
            `${message.category}_${message.objectId}` !=
            `${msg.category}_${msg.objectId}`,
        ),
      );
    }, 7000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="warning">
      <img className="warning__icon" src={icon} />
      <div>
        <div className="warning__title">{message.objectId}</div>
        <div className="warning__body">{message.category}</div>
      </div>
      <div
        className="warning__close"
        onClick={() => {
          setter((messages) =>
            messages.filter(
              (msg) =>
                `${message.category}_${message.objectId}` !=
                `${msg.category}_${msg.objectId}`,
            ),
          );
        }}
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
