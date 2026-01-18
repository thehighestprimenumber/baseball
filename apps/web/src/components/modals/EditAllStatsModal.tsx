import {
  Box,
  Button,
  ButtonGroup,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
} from '@chakra-ui/react'
import { useEffect, useState } from 'react'

export function EditAllStatsModal(props: {
  isOpen: boolean
  onClose: () => void
  initialRows: Array<{ key: string; value: string }>
  onSave: (rows: Array<{ key: string; value: string }>) => Promise<void>
}) {
  const { isOpen, onClose, initialRows, onSave } = props
  const [rows, setRows] = useState(initialRows)

  useEffect(() => {
    if (!isOpen) return
    setRows(initialRows)
  }, [isOpen, initialRows])

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Edit all stats</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Text fontSize="sm" color="gray.600" mb={3}>
            Edit values as text; numbers/booleans will be parsed on save.
          </Text>
          <Box maxH="55vh" overflow="auto" borderWidth="1px" borderColor="gray.200" rounded="md">
            <Table size="sm" variant="simple">
              <Thead position="sticky" top={0} bg="gray.50" zIndex={1}>
                <Tr>
                  <Th w="45%">Key</Th>
                  <Th>Value</Th>
                </Tr>
              </Thead>
              <Tbody>
                {rows.map((row, idx) => (
                  <Tr key={`${row.key}-${idx}`}>
                    <Td fontFamily="mono" fontSize="xs">
                      {row.key}
                    </Td>
                    <Td>
                      <Input
                        size="sm"
                        value={row.value}
                        onChange={(e) => {
                          const v = e.target.value
                          setRows(rows.map((r, i) => (i === idx ? { ...r, value: v } : r)))
                        }}
                      />
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        </ModalBody>
        <ModalFooter>
          <ButtonGroup>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="blue" onClick={() => void onSave(rows)}>
              Save
            </Button>
          </ButtonGroup>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

