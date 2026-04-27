import React, { useEffect, useState } from "react";
import { GetNotificationsAPI } from "../api/notifications";
import NotificationItem from "../components/NotificationItem";

import "./css/Notifications.css";
import { API } from "../api/general";
export const PopupContext = React.createContext();

const Notifications = () => {
  const [sent, setSent] = useState([]);
  const [received, setReceived] = useState([]);
  const [curPopup, setCurPopup] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      const data = await GetNotificationsAPI();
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
      // to set all notification as seen
      API("/notifications", "PATCH", {});
    };
    fetchData();
  }, []);

  return (
    <>
        <div>Notifications</div>
        <div>
          <div>
            <h3>received</h3>
            {received.map((pack) => (
              <NotificationItem key={pack.notificationId} data={pack} />
            ))}
          </div>
          <div>
            <h3>sent</h3>
            {sent.map((pack) => (
              <NotificationItem key={pack.notificationId} data={pack} />
            ))}
          </div>
        </div>
    </>
  );
};

export default Notifications;
