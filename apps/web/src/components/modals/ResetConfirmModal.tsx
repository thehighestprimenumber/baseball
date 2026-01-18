import {
  Button,
  ButtonGroup,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
} from '@chakra-ui/react'

export function ResetConfirmModal(props: {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
}) {
  const { isOpen, onClose, onConfirm } = props
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Reset player?</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Text>This will restore the player’s stats back to the system (JSON) values, but keep your user description.</Text>
        </ModalBody>
        <ModalFooter>
          <ButtonGroup>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="red" onClick={() => void onConfirm()}>
              Reset
            </Button>
          </ButtonGroup>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

