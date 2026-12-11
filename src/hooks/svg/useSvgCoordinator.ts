import useWindowDimension from "@hooks/resize/useWindowResize";
import Path from "@services/classes";
import { bezierCurve, drawTo } from "@services/classes/PathOperators";
import { isEmptyObject } from "@services/utils/objects-utils";
//import { current } from "immer";
import { useCallback, useEffect, useRef, useState, RefObject } from "react";

export interface UseSvgCoordinatorProps {
  svgRef: RefObject<SVGSVGElement>;
  paths: Record<string, CoordinatorPath[]>;
  options?: Partial<DrawOptions>;
}

export interface CoordinatorPath {
  id: string;
  startElementLabel: string;
  endElementLabel: string;
  startElement: HTMLElement;
  endElement: HTMLElement;
  label?: string | string[];
  link?: string;
}

export interface DrawOptions {
  minimumDistance: number;
  alfa: number;
}

const DEFAULT_OPTIONS = {
  minimumDistance: 15,
  alfa: 40,
};

const COLORS = [
  "#bd65a4",
  "#2fad96",
  "#7b439e",
  "#ff8a00",
  "#3682db",
  "#e74c3c",
  "#9b59b6",
  "#1abc9c",
  "#f39c12",
  "#34495e",
  "#16a085",
  "#8e44ad",
  "#e67e22",
  "#95a5a6",
  "#27ae60",
  "#d35400",
  "#2c3e50",
  "#f1c40f",
  "#3498db",
  "#e91e63",
];

const getPoint = (
  element: HTMLElement,
  { top: svgTop = 0, left: svgLeft = 0 }: Partial<DOMRect>,
  fullWidth: number,
  visibleWidth: number,
  scrollLeft: number = 0,
) => {
  // Get element position relative to viewport
  const { left, top, width } = element.getBoundingClientRect();

// Compute coordinates relative to SVG container
  const x = left - svgLeft + width / 2;
  const y = top - svgTop;
  //log all parameters

  console.log("getPoint", {
    svgTop,
    left,
    top,
    width,
    fullWidth,
    visibleWidth,
    scrollLeft,
    svgLeft,
    x,
    y,
  });
  return [x, y];
};

const calcPointsDistances = (
  el1: HTMLElement,
  el2: HTMLElement,
  svgBoundingClientRect: DOMRect,
  fullWidth: number,
  visibleWidth: number,
  scrollLeft: number = 0,
) => {
  const [x1, y1] = getPoint(
    el1,
    svgBoundingClientRect,
    fullWidth,
    visibleWidth,
    scrollLeft,
  );
  const [x2, y2] = getPoint(
    el2,
    svgBoundingClientRect,
    fullWidth,
    visibleWidth,
    scrollLeft,
  );

  // draw always in the same direction [left - right] so that
  // labels aren't flipped
  if (x1 > x2) {
    // if path from right to left, set starting point as p2
    return {
      p1: { x: x2, y: y2 },
      p2: { x: x1, y: y1 },
      distance: x1 - x2,
      direction: "start",
    };
  }
  return {
    p1: { x: x1, y: y1 },
    p2: { x: x2, y: y2 },
    distance: x2 - x1,
    direction: "end",
  };
};

const useSvgCoordinator = ({
  svgRef,
  paths,
  options,
}: UseSvgCoordinatorProps) => {
  const { minimumDistance, alfa } = { ...DEFAULT_OPTIONS, ...options };

  const [processedPaths, setProcessedPaths] = useState<any>();
  const { windowWidth } = useWindowDimension();

  const calcPaths = useCallback(
    (groupedPaths: any[], offset: number) => {
      let previousGroup = {
        group: "",
        horizontalOffset: 0,
      };

      // Total number of arrows for height calculation
      const totalArrows = groupedPaths.length;

      // Track how many arrows we've seen at each distance for small offset
      const distanceCounters = new Map<number, number>();

      return groupedPaths.map(({ p1, p2, properties, ...rest }, index) => {
        const currentGroup = rest.group;
        const path = new Path(
          rest.direction === "end"
            ? { x: p1.x, y: p1.y }
            : { x: p1.x - 5, y: p1.y - 5 },
        );

        // SIMPLE GUARANTEED HEIGHT ORDERING:
        // Longest distance (index 0) = HIGHEST arc
        // Shortest distance (last index) = LOWEST arc
        // Strict descending order, no exceptions

        const minHeight = 20;
        const maxHeight = 230;
        const heightRange = maxHeight - minHeight;

        // Each arrow gets a guaranteed height based ONLY on its index
        // Larger index = shorter distance = lower height
        const heightStep = heightRange / Math.max(1, totalArrows - 1);
        let baseHeight = maxHeight - index * heightStep;

        // For arrows at same distance (bidirectional or duplicates), add tiny jitter
        // Max ±3px so it NEVER breaks the ordering between different distances
        const distanceKey = Math.round(rest.distance);
        const countAtDistance = distanceCounters.get(distanceKey) || 0;
        distanceCounters.set(distanceKey, countAtDistance + 1);

        // Small jitter: alternate +3, -3, +3, -3... for same-distance arrows
        const jitter = countAtDistance % 2 === 0 ? 3 : -3;
        baseHeight = baseHeight + jitter;

        // offset between each path (for arrows with same distance)
        const offsetPath = offset * (index + 1);

        // horizontal offset for control points of
        // the same group, so that paths don't stack one on top of the other
        const horizontalOffset =
          previousGroup.group === currentGroup
            ? previousGroup.horizontalOffset - alfa
            : 0;

        previousGroup = {
          group: currentGroup,
          horizontalOffset,
        };

        // Add jitter to prevent overlapping arrows
        // Use a deterministic jitter based on path properties for consistency
        const jitterSeed = rest.id.length + index;
        const horizontalJitter = Math.sin(jitterSeed * 2) * 15; // ±15px horizontal jitter
        const verticalJitter = Math.cos(jitterSeed * 2.3) * 8; // Small vertical jitter

        // Calculate control point Y offsets using baseHeight
        // baseHeight is already calculated based on distance ordering
        // Longest distance = highest baseHeight, shortest = lowest baseHeight
        const yOffset1 = baseHeight - 0.9 * horizontalOffset + verticalJitter;
        const yOffset2 =
          baseHeight - 0.9 * horizontalOffset + verticalJitter * 0.8;

        path.pipe(
          bezierCurve(
            // first control point with horizontal jitter
            p1.x + horizontalOffset + horizontalJitter,
            p1.y - yOffset1,
            // second control point with different jitter
            p2.x + horizontalJitter * 0.6,
            p2.y - yOffset2,
          ),
          drawTo(
            rest.direction === "end" ? p2.x + 5 : p2.x,
            rest.direction === "end" ? p2.y - 5 : p2.y,
          ),
        );
        return {
          ...rest,
          path,
          label: properties.map((p: any) => p.label),
          link: properties[0]?.link, // Use first link or handle multiple
          id: properties[0]?.id, // Use first id
        };
      });
    },
    [alfa],
  );
  const draw = useCallback(() => {
    if (paths && !isEmptyObject(paths) && svgRef && svgRef.current) {
      console.log("*** current paths ***", paths);
      // get svg bounding box to compute relative measures
      const svgBB = svgRef.current.getBoundingClientRect();
      const scrollContainer = (document.getElementById("main-table-container") as HTMLElement | null) || svgRef.current.parentElement;

      const fullWidth = scrollContainer?.scrollWidth || svgRef.current.scrollWidth;
      const scrollLeft = scrollContainer?.scrollLeft || 0;
      // height of svg container
      const { height } = svgBB;
      console.log("Container info:", {
        visibleWidth: svgBB.width,
        fullWidth,
        scrollLeft,
      });
      // keep track of number of paths to draw
      // iterate on each group
      // each group contains a set of paths from the same source
      interface PathItem {
        properties: Array<{
          id: string;
          label?: string;
          link?: string;
        }>;
        id: string;
        color: string;
        group: string;
        p1: { x: number; y: number };
        p2: { x: number; y: number };
        distance: number;
        direction: string;
      }

      let resultingMap: Record<string, PathItem> = {};

      // Build the resulting map by grouping paths with same start-end elements
      Object.keys(paths).forEach((groupKey, groupIndex) => {
        const currentElement = paths[groupKey];
        for (const item of currentElement) {
          const pathKey = `${item.startElementLabel}-${item.endElementLabel}`;
          console.log("*** Current Key ***", pathKey);

          if (pathKey in resultingMap) {
            // Add to existing path group
            resultingMap[pathKey].properties.push({
              id: item.id,
              label: item.label,
              link: item.link,
            });
          } else {
            // Create new path group
            const results = calcPointsDistances(
              item.startElement,
              item.endElement,
              svgBB,
              fullWidth,
              svgBB.width,
              scrollLeft,
            );
            resultingMap[pathKey] = {
              id: pathKey,
              color: COLORS[groupIndex],
              group: pathKey,
              properties: [
                {
                  id: item.id,
                  label: item.label,
                  link: item.link,
                },
              ],
              ...results,
            };
          }
        }
      });

      // Convert resultingMap to array for processing
      const groupedPaths = Object.values(resultingMap);

      // Compute offset heights based on svg height and number of path groups to draw
      const offset = height / groupedPaths.length - minimumDistance;

      // Order paths in descending order by distance (farthest first, closest last)
      // This is critical: farthest arrows must be processed first to get the highest arc
      // and render first (behind), while closest arrows get the lowest arc and render last (on top)
      groupedPaths.sort((el1, el2) => el2.distance - el1.distance);

      setProcessedPaths(calcPaths(groupedPaths, offset));
    }
  }, [paths, svgRef, windowWidth, minimumDistance, calcPaths]);

  useEffect(() => {
    draw();
  }, [draw]);

  return {
    processedPaths,
    draw,
  };
};

export default useSvgCoordinator;
