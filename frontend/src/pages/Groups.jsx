import React, { useEffect, useRef, useState } from "react";
import { API } from "../api/general";
import GroupCard from "../components/GroupCard";
import "./css/Groups.css";
import CreateGroup from "../components/CreateGroup";

const GroupsRibbon = ({ title, groups, getKey , mine }) => {
  const ribbonRef = useRef(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    if (!ribbonRef.current) return;

    const ribbon = ribbonRef.current;
    const maxScrollLeft = ribbon.scrollWidth - ribbon.clientWidth;

    setCanScrollLeft(ribbon.scrollLeft > 0);
    setCanScrollRight(ribbon.scrollLeft < maxScrollLeft - 1);
  };

  useEffect(() => {
    checkScroll();

    window.addEventListener("resize", checkScroll);

    return () => {
      window.removeEventListener("resize", checkScroll);
    };
  }, [groups]);

  const scroll = (direction) => {
    if (!ribbonRef.current) return;

    ribbonRef.current.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });

    setTimeout(checkScroll, 350);
  };

  return (
    <>
     <p
  className={`title ${
    title === "Explore" ? "explore-title" : "my-groups-title"
  }`}
>
  {title}
</p>

      <div className="groups-ribbon-wrapper">
        { groups.length<=1 &&
          <div className="groups-ribbon">
          {groups.map((group) => (
            <GroupCard data={group} key={getKey(group)} mine={mine} />
          ))}
        </div>
}
        {canScrollLeft && groups.length>1 && (
          <button
            className="ribbon-arrow ribbon-arrow-left"
            onClick={() => scroll("left")}
            aria-label="Scroll left"
          >
            ‹
          </button>
        )}

        <div className="groups-ribbon" ref={ribbonRef} onScroll={checkScroll}>
          {groups.map((group) => (
            <GroupCard data={group} key={getKey(group)} mine={mine} />
          ))}
        </div>

        {canScrollRight && (
          <button
            className="ribbon-arrow ribbon-arrow-right"
            onClick={() => scroll("right")}
            aria-label="Scroll right"
          >
            ›
          </button>
        )}
      </div>
    </>
  );
};

const Groups = () => {
  const [exploreGroups, setExploreGroups] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [create, setCreate] = useState(false);

  useEffect(() => {
    const asyncEffect = async () => {
      const memberships = (await API("/members", "PUT")).GroupMembers;

      const temp = await Promise.all(
        memberships.map(async (g) => {
          const data = (await API("/groups", "PUT", { groupId: g.groupId }))
            .Groups;

          return {
            id: g.groupId,
            title: data.title,
            desc: data.description,
          };
        })
      );

      setMyGroups(temp);

      const data = (await API("/groups")).Groups;

      setExploreGroups(
        data.filter(
          (group) => !temp.some((myGroup) => myGroup.id === group.groupId)
        )
      );
    };

    asyncEffect();
  }, []);

  return (
    <>
      <div>Groups</div>
      <button
  type="button"
  className="create-group-btn"
  title="Create Group"
  onClick={() => setCreate(true)}
>
  +
</button>

{create && (
  <CreateGroup
    setGroups={setMyGroups}
    onClose={() => setCreate(false)}
  />
)}

      <GroupsRibbon
        title="Explore"
        groups={exploreGroups}
        getKey={(group) => group.groupId}
      />

      <GroupsRibbon
        title="My Groups"
        groups={myGroups}
        getKey={(group) => group.id}
        mine={true}
      />
    </>
  );
};

export default Groups;