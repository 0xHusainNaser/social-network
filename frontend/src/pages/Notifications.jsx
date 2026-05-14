import React, { useEffect, useState } from "react";
import NotificationItem from "../components/NotificationItem";

import "./css/Notifications.css";
import { API } from "../api/general";
import { useParams } from "react-router-dom";
export const PopupContext = React.createContext();

const selfDelete = (setter) => {
  return (id) => {
    setter((notifications) =>
      notifications.filter((item) => item.notificationId != id),
    );
  };
};

const Notifications = () => {
  const id = useParams().id || "";
  const [highLightId, setHighlight] = useState("");
  const [sent, setSent] = useState([]);
  const [received, setReceived] = useState([]);
  const [curPopup, setCurPopup] = useState({});
  useEffect(() => {
    // to set all notification as seen
    setHighlight(id);
    const fetchData = async () => {
      await API("/notifications", "PATCH", {});
      const data = await API("/notifications");
      const sentPacks = data.Notifications.sent.map((pack) => {
        return {
          sent: true,
          ...pack,
        };
      });
      const receivedPacks = data.Notifications.received.map((pack) => {
        return {
          sent: false,
          ...pack,
        };
      });
      setSent(sentPacks);
      setReceived(receivedPacks);
    };
    fetchData();
  }, [id]);

  return (
    <>
      <div>Notifications</div>
      <div>
        <div>
          {received.length != 0 && <h3>received</h3>}
          {received.map((pack) => (
            <NotificationItem
              key={pack.notificationId}
              data={pack}
              setter={selfDelete(setReceived)}
              highlight={pack.notificationId == highLightId}
            />
          ))}
        </div>
        <div>
          {sent.length != 0 && <h3>sent</h3>}
          {sent.map((pack) => (
            <NotificationItem
              key={pack.notificationId}
              data={pack}
              setter={selfDelete(setSent)}
              highlight={pack.notificationId == highLightId}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default Notifications;
