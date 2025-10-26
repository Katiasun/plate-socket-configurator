import { socket_config } from "./constants";
import { getSocketGroupBounds, isPlateEligibleForSockets } from "./socketCalculations";

/**
 * ✅ Checks whether a socket group stays within the boundaries of the plate.
 *
 * @param {Object} socketGroup - The socket group being validated
 * @param {Object} plate - The plate object with width and height
 * @returns {Object} - Validation result: { isValid: boolean, error: string | null }
 *
 * Ensures that the socket group does not go outside the visible plate area.
 */
export const isWithinPlateBounds = (socketGroup, plate) => {
  const bounds = getSocketGroupBounds(socketGroup);

  if (bounds.left < 0 || bounds.bottom < 0) {
    return {
      isValid: false,
      error: "Steckdose kann nicht außerhalb der Platte platziert werden",
    };
  }

  if (bounds.right > plate.width || bounds.top > plate.height) {
    return {
      isValid: false,
      error: "Steckdose geht über den Rand der Platte hinaus",
    };
  }

  return { isValid: true, error: null };
};

/**
 * ✅ Checks if the socket group keeps the minimum distance from all plate edges.
 *
 * @param {Object} socketGroup - The socket group being validated
 * @param {Object} plate - The plate dimensions
 * @returns {Object} - Validation result with error message if distance rule is violated
 *
 * Prevents sockets from being placed too close to the plate borders.
 */
export const hasValidEdgeDistance = (socketGroup, plate) => {
  const bounds = getSocketGroupBounds(socketGroup);
  const minDist = socket_config.min_edge_distance;

  if (bounds.left < minDist) {
    return {
      isValid: false,
      error: `Mindestabstand zum linken Rand: ${minDist} cm`,
    };
  }

  if (bounds.bottom < minDist) {
    return {
      isValid: false,
      error: `Mindestabstand zum unteren Rand: ${minDist} cm`,
    };
  }

  if (plate.width - bounds.right < minDist) {
    return {
      isValid: false,
      error: `Mindestabstand zum rechten Rand: ${minDist} cm`,
    };
  }

  if (plate.height - bounds.top < minDist) {
    return {
      isValid: false,
      error: `Mindestabstand zum oberen Rand: ${minDist} cm`,
    };
  }

  return { isValid: true, error: null };
};

/**
 * ✅ Checks whether the current socket group overlaps with any other socket group.
 *
 * @param {Object} socketGroup - The active socket group being placed
 * @param {Array} otherGroups - List of all other socket groups on the same plate
 * @returns {Object} - Validation result indicating overlap issues
 *
 * Ensures a minimum spacing between sockets to avoid overlap or visual collision.
 */
export const hasOverlapWithOthers = (socketGroup, otherGroups) => {
  const bounds1 = getSocketGroupBounds(socketGroup);
  const minDist = socket_config.min_group_distance;

  for (const other of otherGroups) {
    if (other.id === socketGroup.id) continue;

    const bounds2 = getSocketGroupBounds(other);

    const horizontalOverlap =
      bounds1.left < bounds2.right + minDist && bounds1.right + minDist > bounds2.left;

    const verticalOverlap =
      bounds1.bottom < bounds2.top + minDist && bounds1.top + minDist > bounds2.bottom;

    if (horizontalOverlap && verticalOverlap) {
      return {
        isValid: false,
        error: `Mindestabstand zu anderen Steckdosen: ${minDist} cm`,
      };
    }
  }

  return { isValid: true, error: null };
};

/**
 * 🧩 Performs a full, step-by-step validation for a socket group placement.
 *
 * @param {Object} socketGroup - The socket group to validate
 * @param {Object} plate - The plate object
 * @param {Array} [otherGroups=[]] - Other socket groups on the same plate
 * @returns {Object} - { isValid: boolean, error: string | null }
 *
 * Runs all validation checks in order:
 *  1. Plate size eligibility
 *  2. Bounds within plate
 *  3. Edge distance validation
 *  4. Overlap with other sockets
 */
export const validateSocketGroup = (socketGroup, plate, otherGroups = []) => {
  // 1. Check if the plate is eligible for socket installation
  if (!isPlateEligibleForSockets(plate)) {
    return {
      isValid: false,
      error: `Platte muss mindestens ${socket_config.min_plate_size}x${socket_config.min_plate_size} cm sein`,
    };
  }

  // 2. Check boundaries
  const boundsCheck = isWithinPlateBounds(socketGroup, plate);
  if (!boundsCheck.isValid) return boundsCheck;

  // 3. Check minimum edge distance
  const edgeCheck = hasValidEdgeDistance(socketGroup, plate);
  if (!edgeCheck.isValid) return edgeCheck;

  // 4. Check for overlap with other sockets
  const overlapCheck = hasOverlapWithOthers(socketGroup, otherGroups);
  if (!overlapCheck.isValid) return overlapCheck;

  return { isValid: true, error: null };
};

/**
 * ✏️ Validates user input for numeric position fields.
 *
 * @param {number} value - The entered numeric value
 * @param {string} label - The field label used in error messages
 * @returns {Object} - Validation result object
 *
 * Ensures numeric inputs (like X/Y position or dimension) are within allowed limits.
 */
export const validatePositionInput = (value, min, max, label) => {
  if (value === null || value === undefined || isNaN(value)) {
    return {
      isValid: false,
      error: `${label} ist erforderlich`,
    };
  }

  if (value < min) {
    return {
      isValid: false,
      error: `${label} muss mindestens ${min} cm sein`,
    };
  }

  if (value > max) {
    return {
      isValid: false,
      error: `${label} darf maximal ${max} cm sein`,
    };
  }

  return { isValid: true, error: null };
};
