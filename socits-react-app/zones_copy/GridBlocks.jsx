import { useDrag } from "react-dnd";
import { Box } from "@chakra-ui/react";

const GridBlocks = ({ width, height, type, colour }) => {
    const [{isDragging}, drag] = useDrag(() => ({
        type: "BLOCK",
        item: { width, height, type },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    }));

    return (
        <Box
            ref={drag}
            w={`${width * 2}em`}
            h={`${height * 2}em`}
            bg={colour}
            opacity={isDragging ? 0.5 : 1}
            cursor="grab"
        />
    );
};
export default GridBlocks;