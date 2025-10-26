import { useState } from "react";
import { DimensionInput } from "../../Common/DimensionInput.jsx";
import { socket_config } from "../../../utils/constants.js";
import { isPlateEligibleForSockets } from "../../../utils/socketCalculations.js";
import "./SocketGroupConfig.css";

/**
 * SocketGroupConfig Component
 * ------------------------------------------------
 * UI component for configuring a socket group on a selected plate.
 * Allows selecting a plate, defining socket count, direction, and position.
 *
 * Props:
 * - plates (array): list of all available plates
 * - onAdd (function): callback to add a socket group to a plate
 */

export const SocketGroupConfig = ({ plates, onAdd }) => {
  // State: currently selected plate for the socket group
  const [selectedPlateId, setSelectedPlateId] = useState("");

  // State: number of sockets in this group
  const [count, setCount] = useState(1);

  // State: orientation of sockets ("horizontal" or "vertical")
  const [direction, setDirection] = useState("horizontal");

  // State: distance from the left edge of the plate
  const [leftDistance, setLeftDistance] = useState(socket_config.min_edge_distance + 10);

  // State: distance from the bottom edge of the plate
  const [bottomDistance, setBottomDistance] = useState(socket_config.min_edge_distance + 10);

  // Filter only plates eligible for sockets based on size
  const eligiblePlates = plates.filter(isPlateEligibleForSockets);

  // Find the plate object for the currently selected plate ID
  const selectedPlate = plates.find((p) => p.id === selectedPlateId);

  /**
   * handleSubmit
   * ------------------------------------------------
   * Handles adding the socket group to the selected plate.
   * - Validates if a plate is selected
   * - Calls the onAdd callback with configuration
   * - Resets form state if successful
   */
  const handleSubmit = () => {
    if (!selectedPlateId) {
      alert("Bitte wählen Sie eine Platte aus");
      return;
    }

    console.log("Adding socket to plate:", selectedPlateId, {
      count,
      direction,
      leftDistance,
      bottomDistance,
    });

    const result = onAdd(selectedPlateId, {
      count,
      direction,
      leftDistance,
      bottomDistance,
    });

    console.log("📝 onAdd result:", result);

    if (!result.success) {
      alert(`❌ Fehler: ${result.error}`);
    } else {
      alert("✅ Steckdose hinzugefügt!");
      // Reset form to default values
      setCount(1);
      setDirection("horizontal");
      setLeftDistance(socket_config.min_edge_distance + 10);
      setBottomDistance(socket_config.min_edge_distance + 10);
      setSelectedPlateId("");
    }
  };

  return (
    <div className="socket-group-config">
      {/* Plate selection section */}
      <div className="config-section">
        <h4>Wähle die Rückwand für die Steckdose</h4>
        <div className="plate-selector">
          {eligiblePlates.map((plate) => (
            <button
              key={plate.id}
              className={`plate-card ${selectedPlateId === plate.id ? "selected" : ""}`}
              onClick={() => setSelectedPlateId(plate.id)}
            >
              <div className="plate-preview">
                <div className="plate-icon"></div>
              </div>
              <span className="plate-size">
                {plate.width} × {plate.height} cm
              </span>
            </button>
          ))}
        </div>
        {eligiblePlates.length === 0 && (
          <p className="warning">
            Keine geeigneten Platten verfügbar (min. {socket_config.min_plate_size}×
            {socket_config.min_plate_size} cm)
          </p>
        )}
      </div>

      {/* Socket count and orientation section */}
      {selectedPlateId && (
        <>
          <div className="config-section">
            <h4>Bestimme Anzahl und Ausrichtung der Steckdosen</h4>

            {/* Socket count selection */}
            <div className="count-selector">
              <label>Anzahl</label>
              <div className="count-buttons">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    className={`count-btn ${count === num ? "active" : ""}`}
                    onClick={() => setCount(num)}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {/* Socket orientation selection */}
            <div className="direction-selector">
              <label>Steckdosen-Ausrichtung</label>
              <div className="direction-buttons">
                <button
                  className={`direction-btn ${direction === "horizontal" ? "active" : ""}`}
                  onClick={() => setDirection("horizontal")}
                >
                  ⬌ Horizontal
                </button>
                <button
                  className={`direction-btn ${direction === "vertical" ? "active" : ""}`}
                  onClick={() => setDirection("vertical")}
                >
                  ⬍ Vertikal
                </button>
              </div>
            </div>
          </div>

          {/* Socket position section */}
          <div className="config-section">
            <h4>Positioniere die Steckdose</h4>

            <div className="position-grid">
              {/* Left distance input */}
              <DimensionInput
                value={leftDistance}
                onChange={setLeftDistance}
                min={socket_config.min_edge_distance}
                max={selectedPlate ? selectedPlate.width - socket_config.size : 100}
                label="Abstand von Links"
              />

              {/* Bottom distance input */}
              <DimensionInput
                value={bottomDistance}
                onChange={setBottomDistance}
                min={socket_config.min_edge_distance}
                max={selectedPlate ? selectedPlate.height - socket_config.size : 100}
                label="Abstand von unten"
              />
            </div>
          </div>

          {/* Submit button */}
          <button className="submit-btn" onClick={handleSubmit}>
            Steckdose bestätigen
          </button>
        </>
      )}
    </div>
  );
};
