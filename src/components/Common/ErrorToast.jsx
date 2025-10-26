// src/components/Common/ErrorToast.jsx

import { useEffect } from "react";
import "./ErrorToast.css";

/**
 * ErrorToast Component
 * ------------------------------------------------
 * Displays a temporary toast message for errors, warnings, info, or success.
 *
 * Props:
 * - message (string): text to display in the toast
 * - onClose (function): callback to close the toast
 * - type (string): one of "error", "success", "warning", "info" (default: "error")
 * - duration (number): auto-close duration in milliseconds (default: 5000)
 */
export const ErrorToast = ({ message, onClose, type = "error", duration = 5000 }) => {
  // Auto-close effect: closes the toast after the specified duration
  useEffect(() => {
    if (duration && onClose) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  // Icon mapping for different toast types
  const icons = {
    error: "⚠️",
    success: "✅",
    warning: "⚡",
    info: "ℹ️",
  };

  return (
    <div className={`error-toast ${type}`}>
      {/* Icon corresponding to the type */}
      <span className="toast-icon">{icons[type]}</span>

      {/* Message text */}
      <span className="toast-message">{message}</span>

      {/* Close button */}
      <button onClick={onClose} className="toast-close-btn" aria-label="Закрити">
        ×
      </button>
    </div>
  );
};
