import { useState, useCallback } from "react";
import { validateSocketGroup } from "../utils/socketValidation";
import { getFirstEligiblePlate, isPlateEligibleForSockets } from "../utils/socketCalculations";
import { socket_config } from "../utils/constants";

/**
 * Custom React hook: useSockets
 * ------------------------------------------------
 * This hook manages socket (power outlet) groups on "plates".
 * It handles enabling/disabling sockets, adding, updating, removing,
 * and validating socket groups for each plate.
 */
export const useSockets = (plates, updatePlate) => {
  // State: determines if sockets are globally enabled
  const [socketsEnabled, setSocketsEnabled] = useState(false);

  // State: keeps track of the socket group currently being edited (if any)
  const [editingSocketGroup, setEditingSocketGroup] = useState(null);

  /**
   * toggleSockets(enabled)
   * ------------------------------------------------
   * Enables or disables sockets globally.
   * - If enabled: adds a default socket group to the first eligible plate.
   * - If disabled: removes all socket groups from all plates.
   */
  const toggleSockets = useCallback(
    (enabled) => {
      setSocketsEnabled(enabled);

      if (enabled) {
        // Find the first plate that meets the minimum size requirements
        const eligiblePlate = getFirstEligiblePlate(plates);

        if (!eligiblePlate) {
          return {
            success: false,
            error: "Keine geeignete Platte gefunden (min. 40x40 cm erforderlich)",
          };
        }

        // Create a default socket group
        const defaultSocketGroup = {
          id: crypto.randomUUID(),
          plateId: eligiblePlate.id,
          count: 1,
          direction: "horizontal",
          leftDistance: socket_config.min_edge_distance + 10,
          bottomDistance: socket_config.min_edge_distance + 10,
          isDragging: false,
        };

        // Validate the new socket group against the plate boundaries and existing groups
        const validation = validateSocketGroup(
          defaultSocketGroup,
          eligiblePlate,
          eligiblePlate.socketGroups || []
        );

        if (!validation.isValid) {
          return { success: false, error: validation.error };
        }

        // Update the plate with the new socket group
        updatePlate(eligiblePlate.id, {
          socketGroups: [defaultSocketGroup],
        });

        return { success: true };
      } else {
        // Remove all socket groups from all plates
        plates.forEach((plate) => {
          if (plate.socketGroups && plate.socketGroups.length > 0) {
            updatePlate(plate.id, { socketGroups: [] });
          }
        });

        return { success: true };
      }
    },
    [plates, updatePlate]
  );

  /**
   * addSocketGroup(plateId, config)
   * ------------------------------------------------
   * Adds a new socket group to a specific plate.
   * Validates the plate size and socket group placement before adding.
   */
  const addSocketGroup = useCallback(
    (plateId, config) => {
      const plate = plates.find((p) => p.id === plateId);

      if (!plate) {
        return { success: false, error: "Platte nicht gefunden" };
      }

      if (!isPlateEligibleForSockets(plate)) {
        return {
          success: false,
          error: `Platte muss mindestens ${socket_config.min_plate_size}x${socket_config.min_plate_size} cm sein`,
        };
      }

      // Create a new socket group with default or provided configuration
      const newSocketGroup = {
        id: crypto.randomUUID(),
        plateId,
        count: config.count || 1,
        direction: config.direction || "horizontal",
        leftDistance: config.leftDistance || socket_config.min_edge_distance + 10,
        bottomDistance: config.bottomDistance || socket_config.min_edge_distance + 10,
        isDragging: false,
      };

      // Validate the socket group
      const validation = validateSocketGroup(newSocketGroup, plate, plate.socketGroups || []);

      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      // Add socket group to the plate
      const updatedSocketGroups = [...(plate.socketGroups || []), newSocketGroup];
      updatePlate(plateId, { socketGroups: updatedSocketGroups });

      return { success: true, socketGroupId: newSocketGroup.id };
    },
    [plates, updatePlate]
  );

  /**
   * updateSocketGroup(plateId, socketGroupId, updates)
   * ------------------------------------------------
   * Updates the properties of an existing socket group (e.g., position or count).
   * Validates the updated group to ensure it remains within boundaries and does not overlap.
   */
  const updateSocketGroup = useCallback(
    (plateId, socketGroupId, updates) => {
      console.log("📍 updateSocketGroup called:", { plateId, socketGroupId, updates });
      console.log(
        "📍 Available plates:",
        plates.map((p) => ({ id: p.id, socketGroups: p.socketGroups?.length }))
      );

      const plate = plates.find((p) => p.id === plateId);

      if (!plate) return { success: false, error: "Platte nicht gefunden" };

      const socketGroups = plate.socketGroups || [];
      const socketGroupIndex = socketGroups.findIndex((sg) => sg.id === socketGroupId);

      if (socketGroupIndex === -1) {
        return { success: false, error: "Steckdose nicht gefunden" };
      }

      // Merge existing socket group data with updates
      const updatedSocketGroup = {
        ...socketGroups[socketGroupIndex],
        ...updates,
      };

      // Validate the updated socket group against others
      const otherGroups = socketGroups.filter((sg) => sg.id !== socketGroupId);
      const validation = validateSocketGroup(updatedSocketGroup, plate, otherGroups);

      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      // Replace the old socket group with the updated one
      const updatedSocketGroups = [...socketGroups];
      updatedSocketGroups[socketGroupIndex] = updatedSocketGroup;

      updatePlate(plateId, { socketGroups: updatedSocketGroups });

      return { success: true };
    },
    [plates, updatePlate]
  );

  /**
   * removeSocketGroup(plateId, socketGroupId)
   * ------------------------------------------------
   * Removes a specific socket group from a given plate.
   */
  const removeSocketGroup = useCallback(
    (plateId, socketGroupId) => {
      const plate = plates.find((p) => p.id === plateId);
      if (!plate) return { success: false, error: "Platte nicht gefunden" };

      // Filter out the socket group to be removed
      const updatedSocketGroups = (plate.socketGroups || []).filter(
        (sg) => sg.id !== socketGroupId
      );

      updatePlate(plateId, { socketGroups: updatedSocketGroups });

      return { success: true };
    },
    [plates, updatePlate]
  );

  /**
   * removeAllSocketsFromPlate(plateId)
   * ------------------------------------------------
   * Removes all socket groups from the specified plate.
   */
  const removeAllSocketsFromPlate = useCallback(
    (plateId) => {
      updatePlate(plateId, { socketGroups: [] });
    },
    [updatePlate]
  );

  /**
   * Return all socket management functions and state
   */
  return {
    socketsEnabled, // Boolean: whether sockets are enabled
    toggleSockets, // Function: enable/disable sockets globally
    addSocketGroup, // Function: add a socket group to a plate
    updateSocketGroup, // Function: modify an existing socket group
    removeSocketGroup, // Function: delete one socket group
    removeAllSocketsFromPlate, // Function: delete all socket groups from one plate
    editingSocketGroup, // State: currently edited socket group
    setEditingSocketGroup, // Setter: update current editing socket group
  };
};
