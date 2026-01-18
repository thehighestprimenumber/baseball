import {
  Button,
  ButtonGroup,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  NumberInput,
  NumberInputField,
  Stack,
} from '@chakra-ui/react'
import { useEffect, useState } from 'react'

export type StatsDraft = {
  playerName: string
  position: string
  hits: number | null
  homeRun: number | null
}

export function EditStatsModal(props: {
  isOpen: boolean
  onClose: () => void
  initialDraft: StatsDraft | null
  onSave: (draft: StatsDraft) => Promise<void>
}) {
  const { isOpen, onClose, initialDraft, onSave } = props
  const [draft, setDraft] = useState<StatsDraft | null>(initialDraft)

  useEffect(() => {
    if (!isOpen) return
    setDraft(initialDraft)
  }, [isOpen, initialDraft])

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Edit stats</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          {draft ? (
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>Player name</FormLabel>
                <Input value={draft.playerName} onChange={(e) => setDraft({ ...draft, playerName: e.target.value })} />
              </FormControl>
              <FormControl>
                <FormLabel>Position</FormLabel>
                <Input value={draft.position} onChange={(e) => setDraft({ ...draft, position: e.target.value })} />
              </FormControl>
              <FormControl>
                <FormLabel>Hits</FormLabel>
                <NumberInput
                  value={draft.hits ?? undefined}
                  onChange={(_, v) => setDraft({ ...draft, hits: Number.isFinite(v) ? v : null })}
                  min={0}
                >
                  <NumberInputField />
                </NumberInput>
              </FormControl>
              <FormControl>
                <FormLabel>Home runs</FormLabel>
                <NumberInput
                  value={draft.homeRun ?? undefined}
                  onChange={(_, v) => setDraft({ ...draft, homeRun: Number.isFinite(v) ? v : null })}
                  min={0}
                >
                  <NumberInputField />
                </NumberInput>
              </FormControl>
            </Stack>
          ) : null}
        </ModalBody>
        <ModalFooter>
          <ButtonGroup>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={() => {
                if (!draft) return
                void onSave(draft)
              }}
              isDisabled={!draft}
            >
              Save
            </Button>
          </ButtonGroup>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

