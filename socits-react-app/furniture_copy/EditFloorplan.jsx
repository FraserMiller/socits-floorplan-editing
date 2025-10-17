import { Box, Text, Icon, Button} from "@chakra-ui/react"
import { FaRegEdit } from "react-icons/fa";
import DeskCell from "./DeskCell";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend"
import { useState } from "react"

export const EditFloorplan = ({ numberChairs, numberDesks }) => {
    const [deskRotation, setDeskRotation] = useState(0);
    const [chairRotation, setChairRotation] = useState(0);

    const onRotateDesk = () => {
        setDeskRotation((prev) => (prev + 90) % 360);
    }

    const onRotateChair = () => {
        setChairRotation((prev) => (prev + 90) % 360);
    }

    return (
        <Box display="flex" padding={6} border="1px solid" borderColor="primary.500" flexDirection="column">
            <Text fontSize="2xl" display="flex" alignItems="center">
                <Icon as={FaRegEdit} mr={3}/>
                Edit Floorplan
            </Text>

            <Text fontSize="md" mt={8}>Drag and drop the buttons below onto the floorplan.</Text>

            <Box display="flex" alignItems="flex-start" gap={5} flexDirection="column" mt={5}>
                <DndProvider backend={HTML5Backend}>
                    <Box display="flex" alignItems="center" gap={4}>
                        <DeskCell type="Chair" rotation={chairRotation} onRotate={onRotateChair}/>
                        <Text fontSize="lg">on floorplan: {numberChairs}</Text>
                    </Box>

                    <Box display="flex" alignItems="center" gap={4}>
                        <DeskCell type="Desk" rotation={deskRotation} onRotate={onRotateDesk}/>
                        <Text fontSize="lg">on floorplan: {numberDesks}</Text>
                    </Box>
                </DndProvider>
            </Box>


            <Box display="flex" alignItems="center" gap={5} mt={8}>
                <Button colorScheme="red" fontSize="xl" p={6}>Cancel</Button>
                <Button colorScheme="green" fontSize="xl" p={6}>Save</Button>
            </Box>

        </Box>
    )
};
export default EditFloorplan;