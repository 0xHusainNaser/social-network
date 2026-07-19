import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import { EditRole, DeleteUser } from "../../../utils/administrator/funcs";
import Ban from "./BanUser";
import UserList from "./UserList";
import ConfirmModal from "../../ConfirmModal";
import "../css/ControlUsers.css";

import {
  DndContext,
  closestCenter,
  DragOverlay,
  useDroppable,
} from "@dnd-kit/core";
import UserItem from "./UserItem";

const ROLES = ["owner", "admin", "moderator", "user"];
const isRole = (r) => ROLES.includes(r);

const ControlUsers = ({me}) => {
  const [owners, setOwners] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [moderators, setModerators] = useState([]);
  const [users, setUsers] = useState([]);
  const [bannedUsers, setBannedUsers] = useState([]);

  const [pendingAction, setPendingAction] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [showBanModal, setShowBanModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [roleLoading, setRoleLoading] = useState(false);
  const [roleError, setRoleError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [activeDrag, setActiveDrag] = useState(null);

  const handleDragStart = (event) => {
    const { user, from } = event.active.data.current;
    setActiveDrag({ user, from });
  };

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/users"))["Admin-Users"];

      const bannedIds = new Set(data.bannedUsers.map((user) => user.ID));
      const activeUsers = data.users.filter((user) => !bannedIds.has(user.ID));
      setOwners(activeUsers.filter((user) => user.Role === "owner"));
      setAdmins(activeUsers.filter((user) => user.Role === "admin"));
      setModerators(activeUsers.filter((user) => user.Role === "moderator"));
      setUsers(activeUsers.filter((user) => user.Role === "user"));
      setBannedUsers(data.bannedUsers);
    };

    asyncEffect();
  }, []);

  const roleLists = {
    owner: {
      users: owners,
      setter: setOwners,
    },
    admin: {
      users: admins,
      setter: setAdmins,
    },
    moderator: {
      users: moderators,
      setter: setModerators,
    },
    user: {
      users: users,
      setter: setUsers,
    },
    banned: {
      users: bannedUsers,
      setter: setBannedUsers,
    },
  };

  const handleDragEnd = async ({ active, over }) => {
    setActiveDrag(null);

    if (!over) return;

    const user = active.data.current.user;
    const from = active?.data?.current?.from;
    const to = over.id;

    if (from === to) return;

    if (to === "banned" && isRole(from)) {
      setPendingAction({ user, from, to, action: "ban" });
      setShowBanModal(true);
      return;
    }

    if (from === "banned" && isRole(to)) {
      setPendingAction({ user, from, to, action: "unban" });
      setShowBanModal(true);
      return;
    }

    if (to === "delete-zone" && isRole(from)) {
      setPendingDelete({ user, from });
      setShowDeleteModal(true);
      return;
    }

    if (to === "delete-zone" && from === "banned") {
      setPendingDelete({ user, from: "banned" });
      setShowDeleteModal(true);
      return;
    }

    if (isRole(from) && isRole(to)) {
      setPendingAction({ user, from, to, action: "role" });
      setShowRoleModal(true);
    }
  };

  const closeBanModal = () => {
    setShowBanModal(false);
    setPendingAction(null);
  };

  const confirmRoleChange = async () => {
    const { user, from, to } = pendingAction;

    setRoleLoading(true);
    setRoleError("");

    try {
      await EditRole(user.ID, to);
    } catch (error) {
      setRoleError("Ent Muhan"); //! Need To Change
      setRoleLoading(false);
      return;
    }

    roleLists[from].setter((prev) => prev.filter((u) => u.ID !== user.ID));
    roleLists[to].setter((prev) => [...prev, { ...user, Role: to }]);

    setRoleLoading(false);
    setShowRoleModal(false);
    setPendingAction(null);
    setRoleError("");
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setPendingDelete(null);
    setDeleteError("");
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteLoading(true);
    setDeleteError("");

    try {
      await DeleteUser(pendingDelete.user.ID);
      if (pendingDelete.from === "banned") {
        setBannedUsers((prev) =>
          prev.filter((u) => u.ID !== pendingDelete.user.ID),
        );
      } else {
        roleLists[pendingDelete.from].setter((prev) =>
          prev.filter((u) => u.ID !== pendingDelete.user.ID),
        );
      }
    } catch (error) {
      setDeleteError("Failed to delete user");
      setDeleteLoading(false);
      return;
    }

    setDeleteLoading(false);
    setShowDeleteModal(false);
    setPendingDelete(null);
    setDeleteError("");
  };

  const banProps =
    pendingAction?.action === "unban"
      ? {
          userId: pendingAction?.user.ID,
          users: bannedUsers,
          setter: setBannedUsers,
          updateList: roleLists[pendingAction.to].users,
          setUpdateList: roleLists[pendingAction.to].setter,
          newRole: pendingAction.to,
          toBan: false,
        }
      : {
          userId: pendingAction?.user.ID,
          users: roleLists[pendingAction?.from]?.users,
          setter: roleLists[pendingAction?.from]?.setter,
          updateList: bannedUsers,
          setUpdateList: setBannedUsers,
          toBan: true,
        };

  const DeleteZone = () => {
    const { setNodeRef, isOver } = useDroppable({
      id: "delete-zone",
    });

    return (
      <div
        ref={setNodeRef}
        className={`delete-zone ${
          activeDrag ? "delete-zone-enabled" : ""
        } ${isOver ? "delete-zone-over" : ""}`}
      >
        {activeDrag ? "Drop here to delete user" : "Delete User"}
      </div>
    );
  };

  return (
    <>
      <DndContext
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="control-users-page">
          <div className="cu-header"></div>

          <div className="cu-body">
            <div className="cu-left">
              <UserList
                title="Owners"
                users={owners}
                setter={setOwners}
                type="owner"
                me={me}
              />

              <UserList
                title="Admins"
                users={admins}
                setter={setAdmins}
                type="admin"
                me={me}
              />

              <UserList
                title="Moderators"
                users={moderators}
                setter={setModerators}
                type="moderator"
                me={me}
              />

              <UserList
                title="Users"
                users={users}
                setter={setUsers}
                type="user"
                me={me}
              />
            </div>

            <div className="cu-right">
              <UserList
                title={"Banned"}
                users={bannedUsers}
                setter={setBannedUsers}
                isBanned
                type="banned"
                me={me}
              />
              <DeleteZone />
            </div>
          </div>
        </div>

        <DragOverlay dropAnimation={null}>
          {activeDrag ? (
            <UserItem user={activeDrag.user} from={activeDrag.from} me={me} overlay />
          ) : null}
        </DragOverlay>
      </DndContext>

      {showBanModal && pendingAction && (
        <Ban {...banProps} onClose={closeBanModal} />
      )}

      {showRoleModal && pendingAction && (
        <ConfirmModal
          open={showRoleModal}
          title="Change Role"
          message={`Change ${pendingAction.user.Username}'s role from ${pendingAction.from} to ${pendingAction.to}?`}
          loading={roleLoading}
          error={roleError}
          onConfirm={confirmRoleChange}
          onCancel={() => {
            setShowRoleModal(false);
            setPendingAction(null);
            setRoleError("");
          }}
        />
      )}

      {showDeleteModal && pendingDelete && (
        <ConfirmModal
          open={showDeleteModal}
          title="Delete User"
          message={`Are you sure you want to delete ${pendingDelete.user.Username}?`}
          loading={deleteLoading}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={closeDeleteModal}
        />
      )}
    </>
  );
};

export default ControlUsers;
