import { useDrag } from "react-dnd";
import { Box, IconButton } from "@chakra-ui/react";
import { FaRedoAlt } from "react-icons/fa"

const DeskCell = ({type="Chair", rotation=0, onRotate }) => {
    const width = 0.5;
    const height = 0.5;
    const colour = "#D9D9D9";

    const [{ isDragging }, drag] = useDrag(() => ({
        type: "BLOCK",
        item: { width, height, type, rotation },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    }), [rotation]);

    return (
        <Box
            ref={drag}
            opacity={isDragging ? 0.5 : 1}
            cursor="grab"
            display="flex"
            alignItems="center"
            justifyContent="center"
        >
            {type=="Chair" && (
            <Box w="3em" h="3em">
            <svg
                style={{ transform: `rotate(${rotation}deg)` }}
                width="80%"
                height="80%"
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
            )}

            {type=="Desk" && (
            <Box w="3em" h="3em">
                <svg style={{ transform: `rotate(${rotation}deg)` }} width="50" height="28" viewBox="0 0 50 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="0.5" y="27.5" width="27" height="49" rx="1.5" transform="rotate(-90 0.5 27.5)" fill="#D9D9D9" stroke="black"/>
                </svg>
            </Box>
            )}

            {onRotate && (
            <IconButton
                aria-label="Rotate"
                icon={<FaRedoAlt />}
                size="xs"
                bg="transparent"
                ml={2}
                onClick={onRotate}
            />
            )}
        </Box>
    );
};

export default DeskCell;