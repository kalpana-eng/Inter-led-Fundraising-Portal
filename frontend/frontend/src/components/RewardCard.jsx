import React from "react";

const RewardCard = ({ title, amount, rewardType, unlocked, claimed, onClaim }) => {
  return (
    <div className={`reward-card ${unlocked ? "reward-card--unlocked" : ""}`}>
      <span>{claimed ? "Claim requested" : unlocked ? "Unlocked" : "Locked"}</span>
      <h4>{title}</h4>
      <p>{rewardType}</p>
      <p>Unlock at Rs {amount.toLocaleString()}</p>
      {unlocked && !claimed && (
        <button type="button" onClick={onClaim}>Claim reward</button>
      )}
    </div>
  );
};

export default RewardCard;
