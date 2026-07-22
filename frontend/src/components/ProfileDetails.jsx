import React, { useEffect, useRef, useState } from "react";
import { API } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";
import {
  GetFollowRequest,
  getUserAndAvatar,
  GetUserPrivacy,
  ObjEqual,
} from "../utils/helpers";
import { useNavigate } from "react-router-dom";
import AddReport from "./AddReport";
import privateIcon from "../assets/icons/lock.svg";
import publicIcon from "../assets/icons/unlock.svg";
import EditProfile from "./EditProfile";
import defaultPfp from "../assets/images/default_pfp.jpg";
import ConfirmModal from "./ConfirmModal";
import ProfileFollows from "./ProfileFollows";

const ProfileDetails = ({ id, me, setUser, error, setError, isAdmin }) => {
  const navigate = useNavigate();
  const [details, setDetails] = useState({});
  const [follows, setFollows] = useState({ followers: [], following: [] });
  const [isRequested, setIsRequested] = useState({
    exists: false,
    notificationId: "",
  });
  const [showReportModel, setShowReportModal] = useState({
    open: false,
    id: null,
  });
  const info = useRef([]);
  const [isEditModal, setIsEditModal] = useState(false);
  const [blockModal, setBlockModal] = useState(false);
  const [showFollowers, setShowFollowers] = useState(false);
  const [openFollows, setOpenFollows] = useState(false);
  // console.log("id:", id, ",me:", me);

  useEffect(() => {
    const asyncEffect = async () => {
      setError(false);
      try {
        const data = await getUserAndAvatar(id, isAdmin);
        console.log(data);

        const follows = (await API("/follows", "PUT", { userId: 0 })).Follows;
        setFollows({
          followers: follows.followers,
          following: follows.following,
        });

        const userPrivacy = await GetUserPrivacy(id);
        if (
          userPrivacy === 0 ||
          Object.keys(follows.following).includes(String(id)) ||
          id === 0 ||
          (data?.ID === me?.ID && data?.ID)
        ) {
          data.follows = (await API("/follows", "PUT", { userId: id })).Follows;
        }
        if (ObjEqual({ ...data, avatar: null }, { ...details, avatar: null }))
          return;
        info.current = Object.entries(data);

        setDetails(data);
        const req = await GetFollowRequest(id);
        setIsRequested(req);
      } catch (err) {
        console.log(err);

        if (id !== 0 && id !== me?.ID) {
          setError(true);
        }
      }
    };
    asyncEffect();
  }, [id]);

  const follow = async () => {
    if (isRequested.exists) {
      await API("/notifications", "DELETE", {
        notificationId: isRequested.notificationId,
      });
      setIsRequested(false, "");
      return;
    }
    try {
      const res = await API("/follows", "POST", { userId: id });
      if (res.Follows === "Operation Completed Successfully") {
        setIsRequested(await GetFollowRequest(id));
        return;
      }
      setDetails((prev) => ({
        ...prev,
        follows: {
          ...prev.follows,
          followers: { ...prev.follows.followers, [me.ID]: me.Username },
        },
      }));
      const follows = (await API("/follows", "PUT", { userId: 0 })).Follows;
      setFollows({
        followers: follows.followers,
        following: follows.following,
      });
    } catch (error) {
      console.error(error);
    }
  };
  const unfollow = async () => {
    try {
      const res = await API("/follows", "DELETE", { followedId: id });

      setDetails((prev) => {
        const updated = { ...prev.follows.followers };

        delete updated[me.ID];

        return {
          ...prev,
          follows: { ...prev.follows, followers: updated },
        };
      });
    } catch (error) {
      console.error(error);
    }
    const follows = (await API("/follows", "PUT", { userId: 0 })).Follows;
    setFollows({
      followers: follows.followers,
      following: follows.following,
    });
  };

  const updateProfileDetails = async () => {
    const data = await getUserAndAvatar(id);

    setDetails((prev) => ({
      ...prev,
      ...data,
      follows: prev.follows,
    }));
    setUser(data);
    setIsEditModal(false);
  };

  const blockUser = async () => {
    try {
      await API("/blocks", "POST", { userId: id });
      setError(true);
    } catch (error) {}
  };

  if (!me || !details) return;
  const followingUsernames = Object.values(follows.following);
  const followerUsernames = Object.values(follows.followers);
  const displayName = details.Nickname || details.Username || "Profile";
  const joinedDate = details.CreatedAt
    ? new Date(details.CreatedAt).toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
      })
    : null;

  if (error) {
    return (
      <div className="profile-details-wrapper">
        <div className="profile-card">
          <div
            className="profile-avatar-wrapper"
            style={{ display: "flex", alignItems: "center", gap: "12px" }}
          >
            <img
              loading="lazy"
              className="profile-avatar"
              src={defaultPfp}
              alt="profile"
            />
            <p className="nickname">User Not Found</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-details-wrapper">
      <div className="profile-card">
        <div className="profile-cover">
          <div className="profile-cover-glow" />
        </div>
        <div className="profile-header-area">
          <div className="profile-avatar-wrapper">
            {details.HasAvatar ? (
              <ImageFromBytes bytes={details.avatar} cName="profile-avatar" />
            ) : (
              <img
                loading="lazy"
                className="profile-avatar"
                src={details.avatar}
                alt={`${displayName} profile`}
              />
            )}
          </div>
          <div className="profile-actions">
            {id === 0 || id === me.ID ? (
              <button
                onClick={() => setIsEditModal(true)}
                className="btn edit-btn"
                type="button"
              >
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setBlockModal(true);
                  }}
                  className="block-btn"
                >
                  Block
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowReportModal({ open: true, id });
                  }}
                  className="report-btn"
                  type="button"
                >
                  Report
                </button>
                <div className="profile-relationship-actions">
                  {followingUsernames.includes(details.Username) ||
                  followerUsernames.includes(details.Username) ? (
                    <button
                      onClick={() => {
                        navigate(`/dms/${id}`);
                      }}
                      className="dm-btn"
                      type="button"
                    >
                      Message
                    </button>
                  ) : (
                    <></>
                  )}
                  {followingUsernames.includes(details.Username) ? (
                    <button
                      onClick={unfollow}
                      className="unfollow-btn"
                      type="button"
                    >
                      Unfollow
                    </button>
                  ) : isRequested.exists ? (
                    <button
                      onClick={follow}
                      className="unfollow-btn"
                      type="button"
                    >
                      Requested
                    </button>
                  ) : (
                    <button
                      onClick={follow}
                      className="follow-btn"
                      type="button"
                    >
                      {followerUsernames.includes(details.Username)
                        ? "Follow Back"
                        : "Follow"}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="profile-information">
          <div className="profile-header">
            <div className="profile-name">
              <div className="profile-title-row">
                <p className="username">{displayName}</p>
                <span className="profile-privacy">
                  <img
                    src={details.Privacy === 0 ? publicIcon : privateIcon}
                    alt={
                      details.Privacy === 0
                        ? "Public profile"
                        : "Private profile"
                    }
                  />
                  {details.Privacy === 0 ? "Public" : "Private"}
                </span>
              </div>
              <p className="nickname">@{details.Username}</p>
            </div>
          </div>

          <p className="bio">{details.Bio || "No bio yet."}</p>
          <div className="profile-meta">
            {joinedDate && <span>Joined {joinedDate}</span>}
            {details.Role && <span>{details.Role}</span>}
          </div>
          {details?.follows != undefined && (
            <div className="profile-stats">
              <span
                style={{
                  cursor: id === 0 || id === me.ID ? "pointer" : "default",
                }}
                onClick={() => {
                  if (id === 0 || id === me.ID) {
                    setShowFollowers(true);
                    setOpenFollows(true);
                  }
                }}
              >
                <strong>
                  {Object.keys(details?.follows?.followers).length}
                </strong>{" "}
                Followers
              </span>
              <span
                style={{
                  cursor: id === 0 || id === me.ID ? "pointer" : "default",
                }}
                onClick={() => {
                  if (id === 0 || id === me.ID) {
                    setShowFollowers(false);
                    setOpenFollows(true);
                  }
                }}
              >
                <strong>
                  {Object.keys(details?.follows?.following).length}
                </strong>{" "}
                Following
              </span>
            </div>
          )}
        </div>
      </div>
      {showReportModel.open && (
        <AddReport
          objectId={showReportModel.id}
          objectType={"users"}
          onCancel={() => setShowReportModal(false, null)}
        />
      )}
      {isEditModal && (
        <EditProfile
          info={details}
          onClose={() => setIsEditModal(false)}
          onProfileUpdated={updateProfileDetails}
        />
      )}
      {blockModal && (
        <ConfirmModal
          open={blockModal}
          title={"Block User"}
          message={`Are you sure want to block ${details.Username}?`}
          onConfirm={() => {
            blockUser();
            setBlockModal(false);
          }}
          onCancel={() => setBlockModal(false)}
        />
      )}
      {openFollows && showFollowers !== null && (
        <ProfileFollows
          id={id}
          showfollowers={showFollowers}
          setShowFollowers={setShowFollowers}
        />
      )}
    </div>
  );
};

export default ProfileDetails;
