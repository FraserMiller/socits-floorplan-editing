import { useDrop } from "react-dnd";
import { Box } from "@chakra-ui/react";

const GridCell = ({ onDrop, isOccupied, isPreviewArea, onHover, onLeave, colour, style, size="8em" }) => {
  const [{}, drop] = useDrop(() => ({
    accept: "BLOCK",
    drop: (item) => {
      onDrop(item);
    },
    hover (item) {
      onHover(item);
    },
  }), [onDrop, onHover]);

  return (
    <Box
      ref={drop}
      bg={isOccupied ? colour : isPreviewArea ? "blue.100" : "white"}
      border="1px solid #ccc"
      w={size}
      h={size}
      onMouseLeave={onLeave}
      style={style}
    />
  );
};

export default GridCell;