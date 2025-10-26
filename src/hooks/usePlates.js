import { useState, useCallback } from "react";
import { plate_config } from "../utils/constants";

/**
 * Custom React hook: usePlates
 * ------------------------------------------------
 * This hook manages "plates", which are the base units for placing socket groups.
 * It provides functions to add, update, remove, and retrieve plates.
 */
export const usePlates = () => {
  // State: list of all plates
  const [plates, setPlates] = useState([
    {
      id: crypto.randomUUID(),
      width: plate_config.default_width,
      height: plate_config.default_height,
      order: 0, // Determines position/order of the plate
      socketGroups: [], // List of socket groups assigned to this plate
    },
  ]);

  /**
   * addPlate(config)
   * ------------------------------------------------
   * Adds a new plate with optional configuration (width, height).
   * Assigns it the next order number and initializes with no socket groups.
   */
  const addPlate = useCallback(
    (config = {}) => {
      const newPlate = {
        id: crypto.randomUUID(),
        width: config.width || plate_config.default_width,
        height: config.height || plate_config.default_height,
        order: plates.length, // New plate gets the next order index
        socketGroups: [],
      };

      setPlates((prev) => [...prev, newPlate]);
      return { success: true, plateId: newPlate.id };
    },
    [plates.length]
  );

  /**
   * updatePlate(plateId, updates)
   * ------------------------------------------------
   * Updates an existing plate's properties (width, height, socketGroups, etc.).
   * Returns a success object.
   */
  const updatePlate = useCallback((plateId, updates) => {
    setPlates((prev) =>
      prev.map((plate) => {
        if (plate.id === plateId) {
          return { ...plate, ...updates };
        }
        return plate;
      })
    );
    return { success: true };
  }, []);

  /**
   * removePlate(plateId)
   * ------------------------------------------------
   * Removes a plate by its ID.
   * Ensures that at least one plate always remains.
   */
  const removePlate = useCallback(
    (plateId) => {
      if (plates.length === 1) {
        return {
          success: false,
          error: "Mindestens eine Platte ist erforderlich",
        };
      }

      setPlates((prev) => prev.filter((plate) => plate.id !== plateId));
      return { success: true };
    },
    [plates.length]
  );

  /**
   * getPlateById(plateId)
   * ------------------------------------------------
   * Retrieves a plate object by its unique ID.
   */
  const getPlateById = useCallback(
    (plateId) => {
      return plates.find((plate) => plate.id === plateId);
    },
    [plates]
  );

  /**
   * Return all plate management functions and state
   */
  return {
    plates, // Array of all plates
    addPlate, // Function: add a new plate
    setPlates, // Setter: manually update the plates state
    updatePlate, // Function: update an existing plate
    removePlate, // Function: remove a plate
    getPlateById, // Function: retrieve a plate by ID
  };
};
