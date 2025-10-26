import { socket_config } from "./constants";

/**
 * Calculate socket group sizes
 */
export const getSocketGroupDimensions = (count, direction) => {
  const singleSize = socket_config.size;
  const totalGaps = (count - 1) * socket_config.gap;

  if (direction === "horizontal") {
    return {
      width: count * singleSize + totalGaps,
      height: singleSize,
    };
  } else {
    return {
      width: singleSize,
      height: count * singleSize + totalGaps,
    };
  }
};

/**
 * Calculate anchor point (bottom-left center of the first socket)
 */
export const calculateAnchorPoint = (leftDistance, bottomDistance) => {
  return {
    x: leftDistance + socket_config.size / 2,
    y: bottomDistance + socket_config.size / 2,
  };
};

/**
 * Calculate socket group bounds on plate
 */
export const getSocketGroupBounds = (socketGroup) => {
  const { width, height } = getSocketGroupDimensions(socketGroup.count, socketGroup.direction);

  return {
    left: socketGroup.leftDistance,
    right: socketGroup.leftDistance + width,
    bottom: socketGroup.bottomDistance,
    top: socketGroup.bottomDistance + height,
    width,
    height,
  };
};

/**
 * Check if the plate is big enough for the sockets
 */
export const isPlateEligibleForSockets = (plate) => {
  return (
    plate.width >= socket_config.min_plate_size && plate.height >= socket_config.min_plate_size
  );
};

/**
 * Get the first matching plate for the socket group
 */
export const getFirstEligiblePlate = (plates) => {
  return plates.find(isPlateEligibleForSockets);
};

/**
 * Convert cm to pixels for canvas
 */
export const cmToPixels = (cm, scale = 2) => {
  return cm * scale;
};

/**
 * Convert pixels to cm
 */
export const pixelsToCm = (pixels, scale = 2) => {
  return pixels / scale;
};
