// src/components/Canvas/SocketGroup.jsx

import { useState } from "react";
import { getSocketGroupBounds } from "../../utils/socketCalculations";
import { validateSocketGroup } from "../../utils/socketValidation";
import { socket_config, scale } from "../../utils/constants";
import "./SocketGroup.css";

/**
 * SocketGroup Component
 * ------------------------------------------------
 * Represents a group of sockets (power outlets) on a plate.
 * Supports dragging with validation and renders in SVG coordinates.
 *
 * Props:
 * - socketGroup: object with socket group data (position, count, direction)
 * - plate: parent plate object (width, height)
 * - otherSocketGroups: array of other socket groups on the same plate for validation
 * - onUpdate: callback when socket group position is updated
 * - canvasScale: scaling factor for the canvas
 */

export const SocketGroup = ({
  socketGroup,
  plate,
  otherSocketGroups,
  onUpdate,
  canvasScale = 1,
}) => {
  // Local state to track dragging and temporary position during drag
  const [isDragging, setIsDragging] = useState(false);
  const [tempPosition, setTempPosition] = useState(null);

  // Calculate bounds of the socket group
  const bounds = getSocketGroupBounds(socketGroup);

  // Current position (temporary during drag or original)
  const currentLeft = tempPosition?.leftDistance ?? socketGroup.leftDistance;
  const currentBottom = tempPosition?.bottomDistance ?? socketGroup.bottomDistance;

  // Convert to pixel coordinates for SVG rendering
  const renderX = currentLeft * scale * canvasScale;
  const renderY = (plate.height - currentBottom - bounds.height) * scale * canvasScale;

  /**
   * handleMouseDown / handleTouchStart
   * ------------------------------------------------
   * Initialize drag, convert mouse/touch coordinates to SVG space,
   * update temporary position during drag, validate and commit on release.
   */

  const handleMouseDown = (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Get SVG element
    const svg = e.currentTarget.ownerSVGElement;
    const svgPoint = svg.createSVGPoint();

    // Function to convert mouse coordinates to SVG coordinates
    const getSVGCoordinates = (clientX, clientY) => {
      svgPoint.x = clientX;
      svgPoint.y = clientY;
      return svgPoint.matrixTransform(svg.getScreenCTM().inverse());
    };

    // Initial SVG mouse position
    const startSVGCoords = getSVGCoordinates(e.clientX, e.clientY);

    const startData = {
      startSVGX: startSVGCoords.x,
      startSVGY: startSVGCoords.y,
      startLeft: socketGroup.leftDistance,
      startBottom: socketGroup.bottomDistance,
    };

    setIsDragging(true);

    // Move handler
    const moveHandler = (e) => {
      const currentSVGCoords = getSVGCoordinates(e.clientX, e.clientY);

      // Only scale (canvasScale is already included in SVG coordinates)
      const deltaX = (currentSVGCoords.x - startData.startSVGX) / scale;
      const deltaY = -(currentSVGCoords.y - startData.startSVGY) / scale;

      const newLeft = Math.max(
        0,
        Math.min(plate.width - bounds.width, startData.startLeft + deltaX)
      );
      const newBottom = Math.max(
        0,
        Math.min(plate.height - bounds.height, startData.startBottom + deltaY)
      );

      // VALIDATION
      const tempSocketGroup = {
        ...socketGroup,
        leftDistance: newLeft,
        bottomDistance: newBottom,
      };

      const validation = validateSocketGroup(tempSocketGroup, plate, otherSocketGroups);

      setTempPosition({
        leftDistance: newLeft,
        bottomDistance: newBottom,
        isValid: validation.isValid,
        error: validation.error,
      });
    };

    // Up handler
    const upHandler = () => {
      setIsDragging(false);
      window.removeEventListener("mousemove", moveHandler);
      window.removeEventListener("mouseup", upHandler);

      if (tempPosition) {
        //CHECK if the position is valid
        if (tempPosition.isValid === false) {
          // Don't save, show error
          alert(tempPosition.error);
          setTempPosition(null);
          return;
        }

        const result = onUpdate({
          leftDistance: tempPosition.leftDistance,
          bottomDistance: tempPosition.bottomDistance,
        });

        if (!result.success) {
          alert(result.error);
        }
        setTempPosition(null);
      }
    };

    window.addEventListener("mousemove", moveHandler);
    window.addEventListener("mouseup", upHandler);
  };

  // Touch events
  const handleTouchStart = (e) => {
    const touch = e.touches[0];

    const svg = e.currentTarget.ownerSVGElement;
    const svgPoint = svg.createSVGPoint();

    const getSVGCoordinates = (clientX, clientY) => {
      svgPoint.x = clientX;
      svgPoint.y = clientY;
      return svgPoint.matrixTransform(svg.getScreenCTM().inverse());
    };

    const startSVGCoords = getSVGCoordinates(touch.clientX, touch.clientY);

    const startData = {
      startSVGX: startSVGCoords.x,
      startSVGY: startSVGCoords.y,
      startLeft: socketGroup.leftDistance,
      startBottom: socketGroup.bottomDistance,
    };

    setIsDragging(true);

    const touchMoveHandler = (e) => {
      const touch = e.touches[0];
      const currentSVGCoords = getSVGCoordinates(touch.clientX, touch.clientY);

      //Only scale
      const deltaX = (currentSVGCoords.x - startData.startSVGX) / scale;
      const deltaY = -(currentSVGCoords.y - startData.startSVGY) / scale;

      const newLeft = Math.max(
        0,
        Math.min(plate.width - bounds.width, startData.startLeft + deltaX)
      );

      const newBottom = Math.max(
        0,
        Math.min(plate.height - bounds.height, startData.startBottom + deltaY)
      );

      setTempPosition({
        leftDistance: newLeft,
        bottomDistance: newBottom,
      });
    };

    const touchEndHandler = () => {
      setIsDragging(false);
      window.removeEventListener("touchmove", touchMoveHandler);
      window.removeEventListener("touchend", touchEndHandler);

      if (tempPosition) {
        const result = onUpdate({
          leftDistance: tempPosition.leftDistance,
          bottomDistance: tempPosition.bottomDistance,
        });

        if (!result.success) {
          alert(result.error);
        }
        setTempPosition(null);
      }
    };

    window.addEventListener("touchmove", touchMoveHandler);
    window.addEventListener("touchend", touchEndHandler);
  };

  return (
    <g
      className={`socket-group ${isDragging ? "dragging" : ""} ${
        tempPosition?.isValid === false ? "invalid" : ""
      }`}
    >
      {/* Guideline лінії під час drag */}
      {isDragging && (
        <>
          {/* Line on the left */}
          <line
            x1={0}
            y1={renderY + (bounds.height * scale * canvasScale) / 2}
            x2={renderX}
            y2={renderY + (bounds.height * scale * canvasScale) / 2}
            stroke="#10b981"
            strokeWidth="1"
            strokeDasharray="4,4"
          />
          <text
            x={renderX / 2}
            y={renderY + (bounds.height * scale * canvasScale) / 2 - 8}
            fill="#10b981"
            fontSize="11"
            fontWeight="600"
            textAnchor="middle"
          >
            {currentLeft.toFixed(1)} cm
          </text>

          {/* Bottom line */}
          <line
            x1={renderX + (socket_config.size * scale * canvasScale) / 2}
            y1={plate.height * scale * canvasScale}
            x2={renderX + (socket_config.size * scale * canvasScale) / 2}
            y2={renderY + bounds.height * scale * canvasScale}
            stroke="#10b981"
            strokeWidth="1"
            strokeDasharray="4,4"
          />
          <text
            x={renderX + (socket_config.size * scale * canvasScale) / 2 + 8}
            y={
              plate.height * scale * canvasScale -
              (plate.height * scale * canvasScale - renderY - bounds.height * scale * canvasScale) /
                2
            }
            fill="#10b981"
            fontSize="11"
            fontWeight="600"
          >
            {currentBottom.toFixed(1)} cm
          </text>
        </>
      )}

      {/* Socket group */}
      <g
        className="sockets"
        transform={`translate(${renderX}, ${renderY})`}
        style={{ cursor: "move" }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        tabIndex={0}
        aria-label="Перетягнути розетку"
      >
        {/* Draw each socket */}
        {Array.from({ length: socketGroup.count }).map((_, index) => {
          const socketX =
            socketGroup.direction === "horizontal"
              ? index * (socket_config.size + socket_config.gap) * scale * canvasScale
              : 0; // If vertical - X is always 0
          const socketY =
            socketGroup.direction === "vertical"
              ? index * (socket_config.size + socket_config.gap) * scale * canvasScale
              : 0; //If horizontal - Y is always 0

          const socketSize = socket_config.size * scale * canvasScale;

          return (
            <g key={index} transform={`translate(${socketX}, ${socketY})`}>
              {/* Square socket */}
              <rect
                width={socketSize}
                height={socketSize}
                fill="white"
                stroke="#666"
                strokeWidth="2"
                rx="2"
                style={{ pointerEvents: "all" }}
              />

              {/* Socket icon (3 circles) */}
              <circle cx={socketSize / 2} cy={socketSize / 2 - 2} r="2" fill="#666" />
              <circle cx={socketSize / 2 - 3} cy={socketSize / 2 + 3} r="2" fill="#666" />
              <circle cx={socketSize / 2 + 3} cy={socketSize / 2 + 3} r="2" fill="#666" />
            </g>
          );
        })}

        {/* Anchor point (red dot during drag) */}
        {isDragging && (
          <circle
            cx={(socket_config.size * scale * canvasScale) / 2}
            cy={(socket_config.size * scale * canvasScale) / 2}
            r="4"
            fill="#ef4444"
            stroke="white"
            strokeWidth="2"
          />
        )}
      </g>
    </g>
  );
};
