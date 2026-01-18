import {
  Badge,
  Box,
  Button,
  ButtonGroup,
  Collapse,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  HStack,
  Input,
  Skeleton,
  Spacer,
  Stack,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
} from '@chakra-ui/react'
import { useEffect, useState } from 'react'

export type PlayerFieldRow = {
  key: string
  label: string
  value: string
}

export function PlayerDrawer(props: {
  isOpen: boolean
  onClose: () => void

  title: string
  userDescription: string
  onChangeUserDescription: (nextValue: string) => void
  llmDescription: string | null

  error: string | null
  selectedId: string | null
  onRetry: () => void

  rows: PlayerFieldRow[] | null

  isEditing: boolean
  isSaving: boolean
  onStartEdit: () => void
  onCancelEdit: () => void
  onSave: () => void
  onReset: () => void
  onChangeRow: (key: string, nextValue: string) => void
}) {
  const {
    isOpen,
    onClose,
    title,
    userDescription,
    onChangeUserDescription,
    llmDescription,
    error,
    selectedId,
    onRetry,
    rows,
    isEditing,
    isSaving,
    onStartEdit,
    onCancelEdit,
    onSave,
    onReset,
    onChangeRow,
  } = props

  const [showLlmDescription, setShowLlmDescription] = useState(false)

  // If there's no user description (view mode), automatically show the LLM description.
  useEffect(() => {
    if (isEditing) return
    if (!userDescription.trim()) setShowLlmDescription(true)
  }, [isEditing, userDescription])

  return (
    <Drawer isOpen={isOpen} placement="right" onClose={onClose} size="md">
      <DrawerOverlay />
      <DrawerContent>
        <DrawerCloseButton />
        <DrawerHeader>Player</DrawerHeader>
        <DrawerBody>
          {error ? (
            <Box bg="red.50" borderWidth="1px" borderColor="red.200" p={3} rounded="md">
              <Text color="red.800" fontWeight="semibold">
                Failed to load player
              </Text>
              <Text color="red.800" fontSize="sm">
                {error}
              </Text>
              {selectedId ? (
                <Button mt={3} onClick={onRetry} colorScheme="red" variant="outline">
                  Retry
                </Button>
              ) : null}
            </Box>
          ) : rows ? (
            <Stack spacing={4}>
              <Box>
                <Text fontSize="sm" color="gray.600" mb={1}>
                  Description
                </Text>
                {isEditing ? (
                  <Input
                    size="sm"
                    value={userDescription}
                    onChange={(e) => onChangeUserDescription(e.target.value)}
                    isDisabled={isSaving}
                    placeholder="Add your own description (optional)"
                  />
                ) : (
                  <Text whiteSpace="pre-wrap" fontSize="sm">
                    {userDescription.trim()
                      ? userDescription
                      : llmDescription
                        ? llmDescription
                        : 'No user description yet, and LLM description is not available.'}
                  </Text>
                )}
              </Box>

              {userDescription.trim() ? (
                <>
                  <Button size="sm" variant="outline" onClick={() => setShowLlmDescription((s) => !s)}>
                    {showLlmDescription ? 'Hide LLM description' : 'Show LLM description'}
                  </Button>
                  <Collapse in={showLlmDescription} animateOpacity>
                    <Box bg="gray.50" borderWidth="1px" borderColor="gray.200" rounded="md" p={3}>
                      {llmDescription ? (
                        <Text whiteSpace="pre-wrap" fontSize="sm">
                          {llmDescription}
                        </Text>
                      ) : (
                        <Text color="gray.600" fontSize="sm">
                          LLM description isn’t available (missing token or request failed). Set `GITHUB_TOKEN` and reopen
                          this player.
                        </Text>
                      )}
                    </Box>
                  </Collapse>
                </>
              ) : null}

              <Box bg="white" borderWidth="1px" borderColor="gray.200" rounded="lg" overflow="hidden">
                <Table size="sm" variant="simple">
                  <Thead bg="gray.50">
                    <Tr>
                      <Th w="45%">Field</Th>
                      <Th>Value</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {rows.map((row) => (
                      <Tr key={row.key}>
                        <Td fontFamily="mono" fontSize="xs" color="gray.700">
                          {row.label}
                        </Td>
                        <Td>
                          {isEditing ? (
                            <Input
                              size="sm"
                              value={row.value}
                              onChange={(e) => onChangeRow(row.key, e.target.value)}
                              isDisabled={isSaving}
                            />
                          ) : (
                            <Text fontFamily="mono" fontSize="xs" color="gray.900">
                              {row.value.trim() ? row.value : '—'}
                            </Text>
                          )}
                        </Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </Box>
            </Stack>
          ) : (
            <Stack spacing={3}>
              <Skeleton height="20px" />
              <Skeleton height="20px" />
              <Skeleton height="140px" />
            </Stack>
          )}
        </DrawerBody>
        <DrawerFooter>
          {isEditing ? (
            <ButtonGroup w="full">
              <Button flex={1} variant="ghost" onClick={onCancelEdit} isDisabled={isSaving}>
                Cancel
              </Button>
              <Button flex={1} colorScheme="blue" onClick={onSave} isLoading={isSaving} isDisabled={!rows}>
                Save
              </Button>
            </ButtonGroup>
          ) : (
            <ButtonGroup w="full">
              <Button flex={1} variant="outline" colorScheme="red" onClick={onReset} isDisabled={isSaving || !rows}>
                Reset
              </Button>
              <Button flex={1} colorScheme="blue" onClick={onStartEdit} isDisabled={isSaving || !rows}>
                Edit
              </Button>
            </ButtonGroup>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

