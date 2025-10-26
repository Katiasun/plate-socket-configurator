import { useRef, useEffect, useState } from "react";
import { scale } from "../../utils/constants";
import { SocketGroup } from "./SocketGroup";
import "./PlateCanvas.css";

/**
 * PlateCanvas Component
 * ------------------------------------------------
 * Renders all plates on a canvas (SVG) and optionally displays socket groups.
 * Handles responsive resizing and calculates canvas scaling.
 *
 * Props:
 * - plates: array of plate objects
 * - socketsEnabled: boolean, whether to show socket groups
 * - onUpdateSocketGroup: callback to update a socket group position
 */

export const PlateCanvas = ({ plates, socketsEnabled, onUpdateSocketGroup }) => {
  const containerRef = useRef(null); // Reference to div container
  const svgRef = useRef(null); // Reference to SVG element
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 }); // Canvas dimensions

  // Update canvas dimensions on mount and window resize
  useEffect(() => {
    if (!containerRef.current) return;

    const updateDimensions = () => {
      const container = containerRef.current;
      setDimensions({
        width: container.clientWidth,
        height: container.clientHeight,
      });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Calculate total width and max height of all plates
  const totalWidth = plates.reduce((sum, plate) => sum + plate.width, 0);
  const maxHeight = Math.max(...plates.map((p) => p.height));

  // Calculate canvas scaling based on container size
  const canvasScale = Math.min(
    (dimensions.width - 100) / (totalWidth * scale),
    (dimensions.height - 100) / (maxHeight * scale),
    1
  );

  // Calculate final SVG width and height
  const svgWidth = totalWidth * scale * canvasScale + (plates.length - 1) * 20 + 100;
  const svgHeight = maxHeight * scale * canvasScale + 100;

  // Initial X offset for rendering plates
  let currentX = 50;

  return (
    <div ref={containerRef} className="canvas-container">
      <svg
        ref={svgRef}
        className="plate-svg"
        width={svgWidth} //SVG width based on scaling
        height={svgHeight} //SVG height based on scaling
      >
        {/* Grid background */}
        <defs>
          <pattern
            id="grid"
            width={10 * scale * canvasScale}
            height={10 * scale * canvasScale}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${10 * scale * canvasScale} 0 L 0 0 0 ${10 * scale * canvasScale}`}
              fill="none"
              stroke="#f0f0f0"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Render each plate */}
        {plates.map((plate, index) => {
          const plateWidth = plate.width * scale * canvasScale;
          const plateHeight = plate.height * scale * canvasScale;
          const plateX = currentX;
          const plateY = (svgHeight - plateHeight) / 2;

          // Update X for next plate
          currentX += plateWidth + 20; // 20px gap між plates

          return (
            <g key={plate.id} className="plate-group">
              {/* Shadow behind plate */}
              <rect
                x={plateX + 4}
                y={plateY + 4}
                width={plateWidth}
                height={plateHeight}
                fill="#00000015"
                rx="4"
              />

              {/* Plate rectangle */}
              <rect
                x={plateX}
                y={plateY}
                width={plateWidth}
                height={plateHeight}
                fill="white"
                stroke="#d1d5db"
                strokeWidth="2"
                rx="4"
                className="plate-rect"
              />

              {/* Plate dimensions label */}
              <text
                x={plateX + plateWidth / 2}
                y={plateY - 10}
                textAnchor="middle"
                fontSize="12"
                fill="#6b7280"
                fontWeight="500"
              >
                {plate.width} × {plate.height} cm
              </text>

              {/* Plate number label */}
              <text x={plateX + 12} y={plateY + 20} fontSize="14" fill="#9ca3af" fontWeight="600">
                #{index + 1}
              </text>

              {/* Render socket groups if enabled */}
              {socketsEnabled && plate.socketGroups && plate.socketGroups.length > 0 && (
                <g className="plate-sockets" transform={`translate(${plateX}, ${plateY})`}>
                  {plate.socketGroups.map((socketGroup) => (
                    <SocketGroup
                      key={socketGroup.id}
                      socketGroup={socketGroup}
                      plate={plate}
                      otherSocketGroups={plate.socketGroups.filter(
                        (sg) => sg.id !== socketGroup.id
                      )}
                      onUpdate={(updates) => {
                        console.log("🔍 SocketGroup onUpdate called:", {
                          plateId: plate.id,
                          socketGroupId: socketGroup.id,
                          updates,
                        });
                        return onUpdateSocketGroup(plate.id, socketGroup.id, updates);
                      }}
                      canvasScale={canvasScale}
                    />
                  ))}
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="canvas-legend">
        <div className="legend-item">
          <div className="legend-color" style={{ background: "white" }}></div>
          <span>Rückwand</span>
        </div>
        {socketsEnabled && (
          <div className="legend-item">
            <div className="legend-color socket"></div>
            <span>Steckdose</span>
          </div>
        )}
      </div>
    </div>
  );
};
