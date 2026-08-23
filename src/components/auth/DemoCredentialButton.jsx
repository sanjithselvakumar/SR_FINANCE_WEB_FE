import React from "react";

const DemoCredentialButton = ({ label, icon: Icon, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="sr-demo-btn"
      title={`Fill demo credentials for ${label}`}
    >
      {Icon && <Icon size={16} />}
      <span>{label}</span>
    </button>
  );
};

export default DemoCredentialButton;
