// src/components/Common/DimensionInput.jsx

import { useState } from "react";
import "./DimensionInput.css";

/**
 * DimensionInput Component
 * ------------------------------------------------
 * A numeric input field with validation for minimum and maximum values.
 *
 * Props:
 * - value (number): current value of the input
 * - onChange (function): callback when the value changes
 * - min (number): minimum allowed value
 * - max (number): maximum allowed value
 * - label (string): label displayed above the input
 * - unit (string): unit to display next to the input (default: "cm")
 */
export const DimensionInput = ({ value, onChange, min, max, label, unit = "cm" }) => {
  // Local state to manage the input value and validation error
  const [localValue, setLocalValue] = useState(value);
  const [error, setError] = useState(null);

  /**
   * handleChange
   * ------------------------------------------------
   * Validates input as a number and checks against min/max.
   * Updates local state and calls onChange if valid.
   */
  const handleChange = (e) => {
    const newValue = parseFloat(e.target.value);
    setLocalValue(e.target.value);

    if (isNaN(newValue)) {
      setError(`${label} muss eine Zahl sein`);
      return;
    }

    if (newValue < min) {
      setError(`Mindestens ${min} ${unit}`);
      return;
    }

    if (newValue > max) {
      setError(`Maximal ${max} ${unit}`);
      return;
    }

    setError(null);
    onChange(newValue);
  };

  /**
   * handleBlur
   * ------------------------------------------------
   * Resets the input to the last valid value if there is an error or empty input.
   */
  const handleBlur = () => {
    if (error || localValue === "") {
      setLocalValue(value);
      setError(null);
    }
  };

  return (
    <div className="dimension-input">
      {/* Label for the input */}
      <label>{label}</label>

      {/* Input field with unit */}
      <div className="input-wrapper">
        <input
          type="number"
          value={localValue}
          onChange={handleChange}
          onBlur={handleBlur}
          min={min}
          max={max}
          step="0.1"
        />
        <span className="unit">{unit}</span>
      </div>

      {/* Display validation error if present */}
      {error && <span className="error-message">{error}</span>}
    </div>
  );
};
