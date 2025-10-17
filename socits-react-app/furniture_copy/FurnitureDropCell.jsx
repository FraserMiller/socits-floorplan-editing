import { useDrop } from "react-dnd";
import { Box } from "@chakra-ui/react"

export const FurnitureDropCell = ({ zoneId, row, col, droppedItem, onDrop, onDoubleClick }) => {
  const [{ isOver, canDrop, isDragging }, drop] = useDrop(() => ({
    accept: ["FURNITURE", "BLOCK", "Desk", "Chair"],
    drop: (item) => {
      onDrop(item, zoneId, row, col);
      return { zoneId, row, col };
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
      isDragging: monitor.getItem() != null,
    }),
  }));

  const renderItemSVG = (item) => {
    const rotation = item.rotation || 0;
    const colour = "#D9D9D9";

    if (item.type === "Chair") {
      return (
        <Box w="4em" h="4em">
          <svg
            style={{ transform: `rotate(${rotation}deg)` }}
            width="100%"
            height="100%"
            viewBox="0 0 30 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="23" y="12.1499" width="4.25" height="1.7" fill="black" />
            <circle cx="12" cy="13" r="11.5" fill={colour} stroke="black" />
            <path
              d="M25 1V1C27.9014 8.73694 27.9014 17.2631 25 25V25"
              stroke="black"
              strokeWidth="2"
            />
          </svg>
        </Box>
      );
    }

    if (item.type === "Desk") {
      return (
        <Box w="4em" h="4em">
          <svg 
            style={{ transform: `rotate(${rotation}deg)` }} 
            width="100%" 
            height="100%" 
            viewBox="0 0 50 28" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="0.5" y="27.5" width="27" height="49" rx="1.5" transform="rotate(-90 0.5 27.5)" fill={colour} stroke="black"/>
          </svg>
        </Box>
      );
    }

    return null;
  };

  return (
    <Box
      ref={drop}
      border={isOver || isDragging ? "1px solid #ccc" : "none"}
      bg={isOver ? "gray.100" : "transparent"}
      minHeight="2em"
      minWidth="2em"
      display="flex"
      alignItems="center"
      justifyContent="center"
      fontSize="xs"
      fontWeight="bold"
      cursor={droppedItem ? "pointer" : "default"}
      onDoubleClick={() => onDoubleClick(zoneId, row, col)}
      _hover={droppedItem ? { opacity: 0.8 } : {}}
    >
      {droppedItem && renderItemSVG(droppedItem.item)}
    </Box>
  );
};