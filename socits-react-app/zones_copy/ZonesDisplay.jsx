import { Box } from "@chakra-ui/react"
import { useState } from "react";
import { FurnitureDropCell } from "../furniture/FurnitureDropCell";

const CELL_SIZE = "4em";

export const ZonesDisplay = ({ zones, rows = 5, cols = 6, onIncrement }) => {
  const [droppedItems, setDroppedItems] = useState({});

  console.log(zones)
  
  const getZoneBounds = (blocks) => {
    const positions = blocks.map(({ cellIndex, width, height }) => {
      const row = Math.floor(cellIndex / cols);
      const col = cellIndex % cols;

      return {
        startRow: row,
        endRow: row + height - 1,
        startCol: col,
        endCol: col + width - 1,
      };
    });

    const minRow = Math.min(...positions.map((p) => p.startRow));
    const maxRow = Math.max(...positions.map((p) => p.endRow));
    const minCol = Math.min(...positions.map((p) => p.startCol));
    const maxCol = Math.max(...positions.map((p) => p.endCol));

    return {
      gridRow: `${minRow + 1} / ${maxRow + 2}`,
      gridColumn: `${minCol + 1} / ${maxCol + 2}`,
      numCols: (maxCol - minCol + 1) * 2,
      numRows: (maxRow - minRow + 1) * 2,
      minRow,
      minCol
    };
  };

  const handleDrop = (item, zoneId, row, col) => {
    const cellKey = `${zoneId}-${row}-${col}`;
    const rotation = typeof item.rotation === "number" ? item.rotation : 0;

    setDroppedItems(prev => ({
      ...prev,
      [cellKey]: {
        type: item.type,
        item: {
          ...item,
          rotation,
        }
      }
    }));

    if (onIncrement) {
      onIncrement(item.type)
    }
  };

  const handleCellDoubleClick = (zoneId, row, col) => {
    const cellKey = `${zoneId}-${row}-${col}`;
    setDroppedItems(prev => {
      const newItems = { ...prev };
      delete newItems[cellKey];
      return newItems;
    });
  };

  return (
    <Box
      position="relative"
      width="100%"
      minH="70vh"
      borderColor="primary.500"
      borderWidth={1}
      bg="white"
      display="grid"
      gridTemplateColumns={`repeat(${cols}, calc(${CELL_SIZE} * 2))`}
      gridTemplateRows={`repeat(${rows}, calc(${CELL_SIZE} * 2))`}
      gap={0}
    >
      {zones.map((zone) => {
        const bounds = getZoneBounds(zone.blocks);

        const zoneCells = Array.from({ length: bounds.numRows * bounds.numCols }, (_, i) => {
          const row = Math.floor(i / bounds.numCols);
          const col = i % bounds.numCols;
          return { row, col, key: `${zone.id}-${row}-${col}` };
        });

        return (
          <Box
            key={zone.id}
            gridColumn={bounds.gridColumn}
            gridRow={bounds.gridRow}
            border="2px solid"
            borderColor="gray.400"
            position="relative"
            display="grid"
            gridTemplateColumns={`repeat(${bounds.numCols}, 1fr)`}
            gridTemplateRows={`repeat(${bounds.numRows}, 1fr)`}
            bg="transparent"
          >
            {zoneCells.map(({ row, col, key }) => {
              const cellKey = `${zone.id}-${row}-${col}`;
              const droppedItem = droppedItems[cellKey];
              
              return (
                <FurnitureDropCell
                  key={key}
                  zoneId={zone.id}
                  row={row}
                  col={col}
                  droppedItem={droppedItem}
                  onDrop={handleDrop}
                  onDoubleClick={handleCellDoubleClick}
                />
              );
            })}
          </Box>
        );
      })}
    </Box>
  )
}

export default ZonesDisplay;