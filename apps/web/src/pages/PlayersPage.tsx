import { Box, Container, Heading, useDisclosure } from '@chakra-ui/react'
import { useState } from 'react'
import { PlayersTable } from '../components/PlayersTable'
import { PlayerDetailPanel } from '../components/PlayerDetailPanel'

export function PlayersPage() {
  const [listRefreshKey, setListRefreshKey] = useState(0)

  const [selectedId, setSelectedId] = useState<string | null>(null)

  const detailDrawer = useDisclosure()

  return (
    <Box minH="100vh" bg="gray.50">
      <Container maxW="6xl" py={8}>
        <Heading size="lg" mb={6}>
          Baseball Players
        </Heading>

        <PlayersTable
          refreshKey={listRefreshKey}
          onSelect={(id) => {
            setSelectedId(id)
            detailDrawer.onOpen()
          }}
        />
      </Container>

      <PlayerDetailPanel
        selectedId={selectedId}
        isOpen={detailDrawer.isOpen}
        onClose={detailDrawer.onClose}
        onDidMutate={() => setListRefreshKey((k) => k + 1)}
      />
    </Box>
  )
}

