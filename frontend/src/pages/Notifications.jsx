import React, { useEffect, useState } from "react";
import NotificationItem from "../components/NotificationItem";

import "./css/Notifications.css";
import { API } from "../api/general";
import { useParams } from "react-router-dom";
import LoadingCircle from "../components/LoadingCircle";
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
  const [loading, setLoading] = useState(true);
  const [loadingTracker, setLoadingTracker] = useState({ loaded: new Set() });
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
      loadingTracker.target = sentPacks.length + receivedPacks.length;
      setSent(sentPacks);
      setReceived(receivedPacks);
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    loadingTracker.loaded.size == loadingTracker.target &&
      loading &&
      setLoading(false);
  }, [loadingTracker.loaded.size]);

  return (
    <div className="notification-container">
      <div>Notifications</div>
      <div className="notification-tray">
        <div>
          {received.length != 0 && !loading && <h3>received</h3>}
          {received.map((pack) => (
            <NotificationItem
              key={pack.notificationId}
              data={pack}
              setter={selfDelete(setReceived)}
              highlight={pack.notificationId == highLightId}
              tracker={setLoadingTracker}
              hidden={loading}
            />
          ))}
        </div>
        <div>
          {sent.length != 0 && !loading && <h3>sent</h3>}
          {sent.map((pack) => (
            <NotificationItem
              key={pack.notificationId}
              data={pack}
              setter={selfDelete(setSent)}
              highlight={pack.notificationId == highLightId}
              tracker={setLoadingTracker}
              hidden={loading}
            />
          ))}
        </div>
      </div>
      <LoadingCircle trigger={loading} />
    </div>
  );
};

export default Notifications;
