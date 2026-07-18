import React, { useEffect, useRef, useState } from "react";
import { API } from "../api/general";
import GroupCard from "../components/GroupCard";
import "./css/Groups.css";
import CreateGroup from "../components/CreateGroup";

const GroupsRibbon = ({ title, groups, getKey, mine }) => {
  const ribbonRef = useRef(null);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    const ribbon = ribbonRef.current;

    if (!ribbon) return;

    const maxScrollLeft = Math.max(ribbon.scrollWidth - ribbon.clientWidth, 0);
    setCanScrollLeft(ribbon.scrollLeft > 1);
    setCanScrollRight(ribbon.scrollLeft < maxScrollLeft - 1);
  };

  const scrollByAmount = (direction) => {
    const ribbon = ribbonRef.current;

    if (!ribbon) return;

    const firstItem = ribbon.querySelector(".groups-ribbon__item");
    const gap = Number.parseInt(
      getComputedStyle(ribbon).columnGap ||
        getComputedStyle(ribbon).gap ||
        "24",
      10,
    );
    const itemWidth = firstItem?.getBoundingClientRect().width || 240;
    const amount = Math.min(itemWidth + gap, 320);

    ribbon.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });

    setTimeout(checkScroll, 350);
  };

  const handleWheel = (event) => {
    const ribbon = ribbonRef.current;

    if (!ribbon || Math.abs(event.deltaY) === 0) return;

    event.preventDefault();
    ribbon.scrollLeft += event.deltaY;
    window.requestAnimationFrame(checkScroll);
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
    touchStartY.current = event.touches[0].clientY;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null || touchStartY.current === null) return;

    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    const deltaX = touchStartX.current - touchEndX;
    const deltaY = touchStartY.current - touchEndY;

    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      scrollByAmount(deltaX > 0 ? "left" : "right");
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  useEffect(() => {
    checkScroll();

    const ribbon = ribbonRef.current;

    if (!ribbon) return;

    const onScroll = () => checkScroll();
    ribbon.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", checkScroll);

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => checkScroll());
      observer.observe(ribbon);
      return () => {
        observer.disconnect();
        ribbon.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", checkScroll);
      };
    }

    return () => {
      ribbon.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [groups]);

  const sectionTitle = title === "Explore" ? "Explore" : "My Groups";
  const sectionSubtitle =
    title === "Explore"
      ? "Discover communities that fit your interests."
      : "Jump back into the groups you already joined.";

  return (
    <section className="groups-section">
      <div className="groups-section-header">
        <div>
          <h2 className="groups-section-title">{sectionTitle}</h2>
          <p className="groups-section-subtitle">{sectionSubtitle}</p>
        </div>
        <span className="groups-count-pill">
          {groups.length} {groups.length === 1 ? "group" : "groups"}
        </span>
      </div>

      {groups.length === 0 ? (
        <div className="groups-empty-state">
          <p>
            {title === "Explore"
              ? "No new groups are available right now."
              : "You have not joined any groups yet. Start one or discover a few to get going."}
          </p>
        </div>
      ) : (
        <div className="groups-ribbon-wrapper">
          {canScrollLeft && (
            <button
              type="button"
              className="groups-ribbon-arrow groups-ribbon-arrow--left"
              onClick={() => scrollByAmount("left")}
              aria-label="Scroll groups left"
            >
              ‹
            </button>
          )}

          <div
            className="groups-ribbon"
            ref={ribbonRef}
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {groups.map((group) => (
              <div className="groups-ribbon__item" key={getKey(group)}>
                <GroupCard data={group} mine={mine} />
              </div>
            ))}
          </div>

          {canScrollRight && (
            <button
              type="button"
              className="groups-ribbon-arrow groups-ribbon-arrow--right"
              onClick={() => scrollByAmount("right")}
              aria-label="Scroll groups right"
            >
              ›
            </button>
          )}
        </div>
      )}
    </section>
  );
};

const Groups = () => {
  const [exploreGroups, setExploreGroups] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [create, setCreate] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const asyncEffect = async () => {
      setLoading(true);

      try {
        const memberships = (await API("/members", "PUT")).GroupMembers || [];

        const temp = await Promise.all(
          memberships.map(async (g) => {
            const data = (await API("/groups", "PUT", { groupId: g.groupId }))
              .Groups;

            return {
              id: g.groupId,
              title: data.title,
              desc: data.description,
            };
          }),
        );

        const data = (await API("/groups")).Groups || [];

        if (!isMounted) return;

        setMyGroups(temp);
        setExploreGroups(
          data.filter(
            (group) => !temp.some((myGroup) => myGroup.id === group.groupId),
          ),
        );
      } catch (error) {
        if (isMounted) {
          setMyGroups([]);
          setExploreGroups([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    asyncEffect();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="groups-page">
      <header className="groups-page__header">
        <div className="groups-page__header-copy">
          <p className="groups-page__eyebrow">Community hub</p>
          <h1 className="groups-page__title">Groups</h1>
          <p className="groups-page__description">
            Find communities that match your interests, manage the groups you
            belong to, and start something new.
          </p>
        </div>

        <button
          type="button"
          className="create-group-btn"
          title="Create Group"
          onClick={() => setCreate(true)}
        >
          <span className="create-group-btn__icon">＋</span>
          <span>Create group</span>
        </button>
      </header>

      {loading ? (
        <section className="groups-section groups-section--loading">
          <div className="groups-loading-state" aria-label="Loading groups">
            <div className="groups-skeleton-card" />
            <div className="groups-skeleton-card" />
            <div className="groups-skeleton-card" />
          </div>
        </section>
      ) : (
        <div className="groups-content">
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
        </div>
      )}

      {create && (
        <CreateGroup setGroups={setMyGroups} onClose={() => setCreate(false)} />
      )}
    </div>
  );
};

export default Groups;
