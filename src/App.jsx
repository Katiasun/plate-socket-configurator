import { useState } from "react";
import { usePlates } from "./hooks/usePlates";
import { useSockets } from "./hooks/useSockets";
import { PlateCanvas } from "./components/Canvas/PlateCanvas";
import { SocketToggle } from "./components/Controls/SocketToggle/SocketToggle";
import { SocketGroupConfig } from "./components/Controls/SocketGroupConfig/SocketGroupConfig";
import { DimensionInput } from "./components/Common/DimensionInput.jsx";
import { plate_config } from "./utils/constants";
import { ErrorToast } from "./components/Common/ErrorToast";
import "./App.css";

function App() {
  // --- Custom hooks for managing plates and sockets ---
  // usePlates handles all plate-related logic (add, update, remove)
  const { plates, addPlate, updatePlate, removePlate } = usePlates();

  // useSockets manages socket-related logic (enable, add, update, remove)
  const {
    socketsEnabled,
    toggleSockets,
    addSocketGroup,
    updateSocketGroup,
    removeSocketGroup,
    removeAllSocketsFromPlate,
  } = useSockets(plates, updatePlate);

  // Toast state for displaying error or notification messages
  const [toast, setToast] = useState(null);

  /**
   * Handles updates to plate properties such as width or height.
   * If dimensions are changed and sockets exist on the plate,
   * a confirmation prompt appears, as resizing will remove all sockets.
   */
  const handleUpdatePlate = (plateId, updates) => {
    const plate = plates.find((p) => p.id === plateId);

    if ((updates.width || updates.height) && plate?.socketGroups && plate.socketGroups.length > 0) {
      const confirmed = window.confirm(
        "Durch Änderung der Größe werden alle Steckdosen von dieser Platte entfernt. Fortfahren?"
      );

      if (!confirmed) return;

      // Remove all sockets if user confirms size change
      removeAllSocketsFromPlate(plateId);
    }

    updatePlate(plateId, updates);
  };

  /**
   * Displays a toast message (error or info).
   */
  const showToast = (message, type = "error") => {
    setToast({ message, type });
  };

  /**
   * Handles toggling socket functionality ON/OFF.
   * If toggling fails (e.g., invalid plate), an error toast is shown.
   */
  const handleToggleSockets = (enabled) => {
    const result = toggleSockets(enabled);

    if (!result.success) {
      showToast(result.error, "error");
    }
  };

  /**
   * Adds a new socket group to the selected plate.
   * If validation fails, an error toast is displayed.
   */
  const handleAddSocketGroup = (plateId, config) => {
    const result = addSocketGroup(plateId, config);

    if (!result.success) {
      showToast(result.error, "error");
    }
    return result;
  };

  // --- JSX Layout ---
  return (
    <div className="app">
      {/* Toast Notification */}
      {toast && (
        <ErrorToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <div className="app-layout">
        {/* === Canvas Panel (visual preview of plates and sockets) === */}
        <div className="canvas-panel">
          <PlateCanvas
            plates={plates}
            socketsEnabled={socketsEnabled}
            onUpdateSocketGroup={updateSocketGroup}
          />
        </div>

        {/* === Controls Panel (user input controls) === */}
        <div className="controls-panel">
          <div className="controls-header">
            <h1>Socket Plate Configurator</h1>
            <p>Konfigurieren Sie Ihre Rückwände und Steckdosen</p>
          </div>

          {/* === Plate Management Section === */}
          <div className="control-section">
            <h2>Rückwände</h2>

            {/* List of all created plates */}
            {plates.map((plate, index) => (
              <div key={plate.id} className="plate-control">
                <div className="plate-control-header">
                  <h3>Rückwand #{index + 1}</h3>

                  {/* Button to remove plate (visible only if >1 plate) */}
                  {plates.length > 1 && (
                    <button
                      className="remove-btn"
                      onClick={() => removePlate(plate.id)}
                      title="Rückwand entfernen"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* Plate dimension inputs (width/height) */}
                <div className="dimension-inputs">
                  <DimensionInput
                    value={plate.width}
                    onChange={(value) => handleUpdatePlate(plate.id, { width: value })}
                    min={plate_config.min_width}
                    max={plate_config.max_width}
                    label="Breite"
                  />

                  <DimensionInput
                    value={plate.height}
                    onChange={(value) => handleUpdatePlate(plate.id, { height: value })}
                    min={plate_config.min_height}
                    max={plate_config.max_height}
                    label="Höhe"
                  />
                </div>

                {/* List of sockets already added to this plate */}
                {plate.socketGroups && plate.socketGroups.length > 0 && (
                  <div className="socket-list">
                    <div className="socket-count-badge">
                      {plate.socketGroups.length} Steckdose(n)
                    </div>

                    {plate.socketGroups.map((sg, idx) => (
                      <div key={sg.id} className="socket-item">
                        <span>
                          Steckdose #{idx + 1}: {sg.count}x{" "}
                          {sg.direction === "horizontal" ? "⬌" : "⬍"}
                        </span>
                        <button
                          className="remove-socket-btn"
                          onClick={() => removeSocketGroup(plate.id, sg.id)}
                          title="Steckdose entfernen"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Button to add a new plate */}
            <button className="add-plate-btn" onClick={addPlate}>
              + Rückwand hinzufügen
            </button>
          </div>

          {/* === Socket Management Section === */}
          <div className="control-section">
            <h2>Steckdosen</h2>

            {/* Toggle sockets ON/OFF */}
            <SocketToggle enabled={socketsEnabled} onToggle={handleToggleSockets} />

            {/* Display socket configuration form only if sockets are enabled */}
            {socketsEnabled && <SocketGroupConfig plates={plates} onAdd={handleAddSocketGroup} />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
