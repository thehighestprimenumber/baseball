import {
  Button,
  ButtonGroup,
  FormControl,
  FormLabel,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  Textarea,
} from '@chakra-ui/react'
import { useEffect, useState } from 'react'

export function EditDescriptionModal(props: {
  isOpen: boolean
  onClose: () => void
  initialValue: string
  lastUpdatedAt: string | null
  canClear: boolean
  onClear: () => Promise<void>
  onSave: (value: string) => Promise<void>
}) {
  const { isOpen, onClose, initialValue, lastUpdatedAt, canClear, onClear, onSave } = props
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    if (!isOpen) return
    setValue(initialValue)
  }, [isOpen, initialValue])

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Edit user description</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl>
            <FormLabel>User description (shown by default when present)</FormLabel>
            <Textarea value={value} onChange={(e) => setValue(e.target.value)} minH="160px" />
          </FormControl>
          {lastUpdatedAt ? (
            <Text mt={2} fontSize="sm" color="gray.600">
              Last updated: {lastUpdatedAt}
            </Text>
          ) : null}
        </ModalBody>
        <ModalFooter>
          <ButtonGroup>
            <Button variant="outline" onClick={() => void onClear()} isDisabled={!canClear}>
              Clear
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="blue" onClick={() => void onSave(value)} isDisabled={!value.trim()}>
              Save
            </Button>
          </ButtonGroup>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

