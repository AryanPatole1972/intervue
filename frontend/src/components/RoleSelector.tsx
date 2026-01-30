import React from "react";

interface RoleSelectorProps {
  onSelect(role: "teacher" | "student"): void;
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({ onSelect }) => {
  return (
    <div className="screen-container">
      <div className="card role-card">
        <h1 className="title">Live Polling System</h1>
        <p className="subtitle">Select your role to continue</p>
        <div className="role-buttons">
          <button
            className="primary-button"
            onClick={() => onSelect("student")}
          >
            I am Student
          </button>
          <button
            className="secondary-button"
            onClick={() => onSelect("teacher")}
          >
            I am Teacher
          </button>
        </div>
      </div>
    </div>
  );
};

