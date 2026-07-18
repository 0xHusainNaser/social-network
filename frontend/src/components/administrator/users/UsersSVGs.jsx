import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import { GetAge } from "../../../utils/administrator/funcs";

const UsersSVGs = () => {
  const [users, setUsers] = useState(null);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/users"))["Admin-Users"].users;
      setUsers(data);
    };
    asyncEffect();
  }, []);
  return (
    <div className="users-svg-container">
      <div className="summary-charts">
        <PopulationChart usersGender={users?.map((u) => u.Gender)} />
        <PrivilegeChart usersRole={users?.map((u) => u.Role)} />
      </div>
    </div>
  );
};

const PopulationChart = ({ usersGender }) => {
  const totalUsers = usersGender?.length || 0;

  const gendersCount =
    usersGender?.reduce((acc, gender) => {
      acc[gender] = (acc[gender] || 0) + 1;
      return acc;
    }, {}) || {};

  const male = gendersCount.male || 0;
  const female = gendersCount.female || 0;

  const malePercentage = totalUsers ? (male / totalUsers) * 100 : 0;
  const femalePercentage = totalUsers ? (female / totalUsers) * 100 : 0;

  const radius = 65;
  const stroke = 18;
  const circumference = 2 * Math.PI * radius;

  const maleLength = (malePercentage / 100) * circumference;
  const femaleLength = circumference - maleLength;

  return (
    <div
      className="population-chart"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 32,
        color: "#fff",
      }}
    >
      <svg width="180" height="180" viewBox="0 0 180 180">
        <g transform="translate(90 90)">
          <circle
            r={radius}
            fill="none"
            stroke="#2f3136"
            strokeWidth={stroke}
          />

          <circle
            r={radius}
            fill="none"
            stroke="#5865F2"
            strokeWidth={stroke}
            strokeDasharray={`${maleLength} ${circumference}`}
            strokeLinecap="round"
            transform="rotate(-90)"
          />

          <circle
            r={radius}
            fill="none"
            stroke="#F472B6"
            strokeWidth={stroke}
            strokeDasharray={`${femaleLength} ${circumference}`}
            strokeDashoffset={-maleLength}
            strokeLinecap="round"
            transform="rotate(-90)"
          />

          <text
            textAnchor="middle"
            y="-6"
            fontSize="28"
            fontWeight="700"
            fill="#fff"
          >
            {totalUsers}
          </text>

          <text textAnchor="middle" y="18" fontSize="12" fill="#9ca3af">
            Users
          </text>
        </g>
      </svg>

      <div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#5865F2",
            }}
          />
          <span>Male ({male})</span>
          <strong style={{ marginLeft: "auto" }}>
            {malePercentage.toFixed(1)}%
          </strong>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#F472B6",
            }}
          />
          <span>Female ({female})</span>
          <strong style={{ marginLeft: "auto" }}>
            {femalePercentage.toFixed(1)}%
          </strong>
        </div>
      </div>
    </div>
  );
};

const PrivilegeChart = ({ usersRole }) => {
  const roles = ["owner", "admin", "moderator", "user"];

  const privilegeCount =
    usersRole?.reduce((acc, role) => {
      acc[role] = (acc[role] || 0) + 1;
      return acc;
    }, {}) || {};

  const data = roles.map((role) => [role, privilegeCount[role] || 0]);

  const roleIcon = {
    owner: "",
    admin: "",
    moderator: "",
    user: "",
  };

  return (
    <div className="privilege-grid">
      {data.map(([role, count]) => (
        <div key={role} className="privilege-card">
          <div className="privilege-icon">{roleIcon[role.toLowerCase()]}</div>

          <div className="privilege-count">{count}</div>

          <div className="privilege-name">
            {role.charAt(0).toUpperCase() + role.slice(1)}
          </div>
        </div>
      ))}
    </div>
  );
};

export const AgesChart = ({ usersAge }) => {
  const ages = usersAge?.map((date) => GetAge(date)) || [];

  const ageCount = ages.reduce((acc, age) => {
    acc[age] = (acc[age] || 0) + 1;
    return acc;
  }, {});

  const data = Object.entries(ageCount)
    .map(([age, count]) => ({
      age: Number(age),
      count,
    }))
    .sort((a, b) => a.age - b.age);

  const width = 600;
  const height = 260;
  const chartHeight = 180;

  const maxCount = Math.max(...data.map((d) => d.count), 1);

  const barWidth = data.length > 0 ? width / data.length : width;

  return (
    <div className="age-chart">
      <h3>Age Distribution</h3>

      {data.length === 0 ? (
        <p>No data available.</p>
      ) : (
        <div className="age-chart-body">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
          >
            {/* X-axis */}
            <line
              x1="0"
              y1={height - 40}
              x2={width}
              y2={height - 40}
              stroke="#3f3f46"
            />

            {data.map((item, index) => {
              const barHeight = (item.count / maxCount) * chartHeight;

              const x = index * barWidth + 8;
              const y = height - 40 - barHeight;

              return (
                <g key={item.age}>
                  {/* Bar */}
                  <rect
                    x={x}
                    y={y}
                    width={barWidth - 16}
                    height={barHeight}
                    rx="6"
                    fill="#7c5cff"
                  />

                  {/* Count above bar */}
                  <text
                    x={x + (barWidth - 16) / 2}
                    y={y - 8}
                    textAnchor="middle"
                    fill="#e4e4e7"
                    fontSize="12"
                  >
                    {item.count}
                  </text>

                  {/* Age label */}
                  <text
                    x={x + (barWidth - 16) / 2}
                    y={height - 15}
                    textAnchor="middle"
                    fill="#a1a1aa"
                    fontSize="12"
                  >
                    {item.age}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
};
export default UsersSVGs;
