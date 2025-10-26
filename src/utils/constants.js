export const socket_config = {
  size: 7, // cm (each socket 7x7)
  gap: 0.2, // cm (space between sockets)
  min_count: 1,
  max_count: 5,
  min_plate_size: 40, // cm (minimum plate size for sockets)
  min_edge_distance: 3, // cm (from the edges of the plate)
  min_group_distance: 4, // cm (from other socket groups)
};

// Scale for visualization (1cm = 2px)
export const scale = 2;

// Panel configuration
export const plate_config = {
  min_width: 30,
  max_width: 200,
  min_height: 30,
  max_height: 200,
  default_width: 100,
  default_height: 100,
};

// Colors
export const colors = {
  primary: "#10b981",
  border: "#d1d5db",
  background: "#f9fafb",
  error: "#ef4444",
  success: "#10b981",
  warning: "#f59e0b",
};

/**
 * Calculate socket group sizes
 */
export const calculateSocketGroupDimensions = (count, direction) => {
  if (direction === "horizontal") {
    return {
      width: count * socket_config.size + (count - 1) * socket_config.gap,
      height: socket_config.size,
    };
  } else {
    return {
      width: socket_config.size,
      height: count * socket_config.size + (count - 1) * socket_config.gap,
    };
  }
};
