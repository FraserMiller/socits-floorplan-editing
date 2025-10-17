import { Box, Text, Spacer, Icon} from "@chakra-ui/react";
import { FaDeleteLeft } from "react-icons/fa6";


export const ZoneList = ({ zones, onDeleteZone }) => {
    if (!zones || zones.length === 0) {
        return (
            <Box borderColor="primary.500" borderWidth="1px" borderRadius={10} boxShadow="none" bg="transparent" m={0} width="50%">
                <Text fontSize="2xl" fontWeight="semibold" display="flex" justifyContent="flex-start" ml={4} mt={2}>Saved Zones:</Text>
                <Text fontSize="xl" ml={4} mb={4}>No zones created yet.</Text>
            </Box>
        )
    }

    return (
        <>
            <Box borderColor="primary.500" borderWidth="1px" borderRadius={10} boxShadow="none" bg="transparent" m={0} width="50%">
            <Text fontSize="2xl" fontWeight="semibold" mb={4} display="flex" justifyContent="flex-start" ml={4} mt={2}>Saved Zones:</Text>
            {zones.length > 0 && zones.map((zone, index) => ( 
                <Box key={zone.id} display="flex" alignItems="center" justifyContent="flex-start" bg="gray.100" p={3} borderRadius="xl" mb={2}>
                    <Box mr={5} width="20px" height="20px" borderRadius="50%" bg={zone.colour} />
                    <Text fontSize="xl">Zone {index + 1}</Text>
                    <Spacer />
                    <Icon as={FaDeleteLeft} cursor="pointer" onClick={() => onDeleteZone(zone.id)}/>
                </Box>
            ))}
            </Box>
        </>
    )
};
export default ZoneList;