import React from "react";
import styled from "styled-components";

const Loading = () => {
  return (
    <StyledWrapper>
      <div className="container">
        <div className="loader" />
      </div>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  .container {
    width:100%;
    display: flex;
    flex-flow: row nowrap;
    justify-content: center;
    position: relative;
  }

  .loader {
    position: absolute;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 3px solid rgb(255,255,255,.2);
    border-top-color: transparent;
    animation: rot1 1.2s linear infinite;
  }

  @keyframes rot1 {
    to {
      transform: rotate(360deg);
    }
  }
`;

export default Loading;
