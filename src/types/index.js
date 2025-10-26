// * @typedef {Object} SocketGroup
// * @property {string} id - Unique identifier
// * @property {string} plateId - ID of the panel it is attached to
// * @property {number} count - Number of sockets (1-5)
// * @property {'horizontal'|'vertical'} direction - Orientation
// * @property {number} leftDistance - Distance from the left in cm
// * @property {number} bottomDistance - Distance from the bottom in cm
// * @property {boolean} isDragging - Is it currently being dragged

/**
 * @typedef {Object} Plate
 * @property {string} id - Unique ID
 * @property {number} width - Width in cm
 * @property {number} height - Height in cm
 * @property {number} order - Display order
 * @property {SocketGroup[]} socketGroups - Array of socket groups on the panel
 */

/**
 * @typedef {Object} ValidationResult
 * @property {boolean} isValid - Is the result valid
 * @property {string|null} error - Error message
 * @property {Object|null} details - Additional information about the error
 */

/**
 * @typedef {Object} Position
 * @property {number} x - X coordinate
 * @property {number} y - Y coordinate
 */

/**
 * @typedef {Object} Bounds
 * @property {number} left - Left border
 * @property {number} right - Right border
 * @property {number} bottom - Bottom border
 * @property {number} top - Top border
 * @property {number} width - Width
 * @property {number} height - Height
 */

export {};
