import { WarehouseBin } from '../types/wms';

export interface GridPoint {
  x: number;
  y: number;
}

// Grid dimensions
const GRID_MAX_X = 8;
const GRID_MAX_Y = 6;

// Aisle shelf obstacle coordinates (bins are located here, accessed from corridors/walkways)
// Shelves are at X in {1, 3, 5, 7} and Y in {1, 2, 3, 4, 5}
function isObstacle(x: number, y: number, isTarget: boolean = false): boolean {
  // Corridors Y=0 and Y=6 are always open
  // Walkway columns X=0, 2, 4, 6, 8 are open for all Y
  if (y === 0 || y === 6) return false;
  if (x === 0 || x === 2 || x === 4 || x === 6 || x === 8) return false;

  // Aisle shelves (X=1,3,5,7, Y=1..5) are obstacles unless we are accessing a target bin
  if (isTarget) return false; // Allow stepping into target bin
  return true;
}

/**
 * A* Shortest Path Algorithm between start point and target point on 2D Warehouse Grid
 */
export function findShortestAStarPath(
  start: GridPoint,
  target: GridPoint,
  isTargetBin: boolean = true
): GridPoint[] {
  if (start.x === target.x && start.y === target.y) {
    return [{ ...start }];
  }

  interface Node {
    x: number;
    y: number;
    g: number;
    h: number;
    f: number;
    parent?: Node;
  }

  const openList: Node[] = [];
  const closedSet = new Set<string>();

  const startNode: Node = {
    x: start.x,
    y: start.y,
    g: 0,
    h: Math.abs(start.x - target.x) + Math.abs(start.y - target.y),
    f: Math.abs(start.x - target.x) + Math.abs(start.y - target.y),
  };

  openList.push(startNode);

  const neighbors = [
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
  ];

  while (openList.length > 0) {
    // Pick node with smallest f score
    openList.sort((a, b) => a.f - b.f);
    const current = openList.shift()!;

    if (current.x === target.x && current.y === target.y) {
      // Reconstruct path
      const path: GridPoint[] = [];
      let curr: Node | undefined = current;
      while (curr) {
        path.unshift({ x: curr.x, y: curr.y });
        curr = curr.parent;
      }
      return path;
    }

    const key = `${current.x},${current.y}`;
    closedSet.add(key);

    for (const { dx, dy } of neighbors) {
      const nx = current.x + dx;
      const ny = current.y + dy;

      if (nx < 0 || nx > GRID_MAX_X || ny < 0 || ny > GRID_MAX_Y) continue;
      const nKey = `${nx},${ny}`;
      if (closedSet.has(nKey)) continue;

      const isDest = nx === target.x && ny === target.y;
      if (isObstacle(nx, ny, isDest && isTargetBin)) continue;

      const gScore = current.g + 1;
      let neighborNode = openList.find((n) => n.x === nx && n.y === ny);

      if (!neighborNode) {
        const hScore = Math.abs(nx - target.x) + Math.abs(ny - target.y);
        neighborNode = {
          x: nx,
          y: ny,
          g: gScore,
          h: hScore,
          f: gScore + hScore,
          parent: current,
        };
        openList.push(neighborNode);
      } else if (gScore < neighborNode.g) {
        neighborNode.g = gScore;
        neighborNode.f = gScore + neighborNode.h;
        neighborNode.parent = current;
      }
    }
  }

  // Fallback if no exact path found
  return [{ ...start }, { ...target }];
}

/**
 * Calculates Manhattan distance between two grid points
 */
export function getManhattanDistance(p1: GridPoint, p2: GridPoint): number {
  return Math.abs(p1.x - p2.x) + Math.abs(p1.y - p2.y);
}

/**
 * Generates an optimized zone-based travel trajectory for picking from entry (0,0) through target bins.
 * Uses Nearest-Neighbor TSP + A* Grid Pathfinding.
 */
export function computeOptimalPickPath(
  start: GridPoint,
  targetBins: WarehouseBin[]
): { path: GridPoint[]; totalDistance: number } {
  if (targetBins.length === 0) {
    return { path: [start], totalDistance: 0 };
  }

  const unvisited = [...targetBins];
  let currentPos = { ...start };
  const fullPath: GridPoint[] = [{ ...currentPos }];
  let totalGridSteps = 0;

  while (unvisited.length > 0) {
    let nearestIdx = 0;
    let minDistance = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const binPoint = { x: unvisited[i].gridX, y: unvisited[i].gridY };
      const dist = getManhattanDistance(currentPos, binPoint);
      if (dist < minDistance) {
        minDistance = dist;
        nearestIdx = i;
      }
    }

    const nextBin = unvisited.splice(nearestIdx, 1)[0];
    const nextPoint = { x: nextBin.gridX, y: nextBin.gridY };

    // Compute A* path from currentPos to nextPoint
    const segmentPath = findShortestAStarPath(currentPos, nextPoint, true);
    
    // Append segment path (excluding the first point which is already in fullPath)
    for (let i = 1; i < segmentPath.length; i++) {
      fullPath.push(segmentPath[i]);
    }

    totalGridSteps += (segmentPath.length - 1);
    currentPos = nextPoint;
  }

  // Return to packing / dispatch station (8, 0)
  const dispatchStation = { x: 8, y: 0 };
  const returnSegment = findShortestAStarPath(currentPos, dispatchStation, false);
  for (let i = 1; i < returnSegment.length; i++) {
    fullPath.push(returnSegment[i]);
  }
  totalGridSteps += (returnSegment.length - 1);

  // 5 meters scale factor per grid cell
  const totalDistance = totalGridSteps * 5;

  return { path: fullPath, totalDistance };
}

