import "./SocketToggle.css";

/**
 * SocketToggle Component
 * ------------------------------------------------
 * A simple toggle switch UI component for enabling or disabling socket placement.
 *
 * Props:
 * - enabled (boolean): determines if the toggle is ON or OFF
 * - onToggle (function): callback function triggered when toggle is changed
 * - disabled (boolean): disables the toggle if true
 *
 * Structure:
 * - A wrapper div contains a label
 * - The label includes:
 *   - a checkbox input bound to `enabled`
 *   - descriptive text
 *   - a styled slider to represent the toggle visually
 */

export const SocketToggle = ({ enabled, onToggle, disabled }) => {
  return (
    <div className="socket-toggle-wrapper">
      <label className="socket-toggle-label">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onToggle(e.target.checked)}
          disabled={disabled}
          className="socket-toggle-input"
        />
        <span className="socket-toggle-text">Ausschnitte für Steckdosen angeben?</span>
        <span className="socket-toggle-switch">
          <span className="socket-toggle-slider"></span>
        </span>
      </label>
    </div>
  );
};
