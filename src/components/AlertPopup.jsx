import React, { useEffect } from "react";
import "./AlertPopup.css";
import { FiCheckCircle, FiXCircle } from "react-icons/fi";

const AlertPopup = ({ type, message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 2500); // auto close after 2.5s
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`alert-popup ${type}`}>
      <div className="alert-content">
        {type === "success" ? (
          <FiCheckCircle className="alert-icon" />
        ) : (
          <FiXCircle className="alert-icon" />
        )}
        <span>{message}</span>
      </div>
    </div>
  );
};

export default AlertPopup;
