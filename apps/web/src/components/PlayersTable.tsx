import {
  Box,
  Button,
  ButtonGroup,
  HStack,
  IconButton,
  Select,
  Text,
} from '@chakra-ui/react'
import { DEFAULT_PAGE_SIZE, Direction, OrderBy } from '@netgym/shared'
import { useEffect, useState } from 'react'
import { listPlayers } from '../api/players'
import type { PlayerListResponse } from '@netgym/shared'
import { PaginationBar } from './PaginationBar'
import { PlayersTableView } from './PlayersTableView'
import { buildPlayersTableModel } from './playersTableModel'

export function PlayersTable(props: {
  onSelect: (id: string) => void
  refreshKey?: number
}) {
  const { onSelect, refreshKey } = props

  const [orderBy, setOrderBy] = useState<OrderBy>(OrderBy.Hits)
  const [direction, setDirection] = useState<Direction>(Direction.Desc)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const [playersResp, setPlayersResp] = useState<PlayerListResponse | null>(null)
  const [playersError, setPlayersError] = useState<string | null>(null)

  async function load() {
    setPlayersError(null)
    try {
      const resp = await listPlayers({ orderBy, direction, page, pageSize })
      setPlayersResp(resp)
    } catch (e) {
      setPlayersResp(null)
      setPlayersError(e instanceof Error ? e.message : 'Failed to load players')
    }
  }

  useEffect(() => {
    void load()
  }, [orderBy, direction, page, pageSize, refreshKey])

  return (
    <Box>
      <HStack mb={4} spacing={4}>
        <ButtonGroup isAttached>
          <Select
            value={orderBy}
            onChange={(e) => {
              setPage(1)
              setOrderBy(e.target.value as OrderBy)
            }}
            bg="white"
            w="180px"
          >
            <option value={OrderBy.Hits}>Order by Hits</option>
            <option value={OrderBy.HomeRun}>Order by HR</option>
          </Select>
          <IconButton
            aria-label="Toggle sort direction"
            onClick={() => {
              setPage(1)
              setDirection((d) => (d === Direction.Asc ? Direction.Desc : Direction.Asc))
            }}
            icon={<Text fontSize="lg">{direction === Direction.Asc ? '↑' : '↓'}</Text>}
            bg="white"
          />
        </ButtonGroup>
      </HStack>

      {playersError ? (
        <Box bg="red.50" borderWidth="1px" borderColor="red.200" p={4} rounded="md">
          <Text color="red.800" fontWeight="semibold">
            Failed to load players
          </Text>
          <Text color="red.800" fontSize="sm">
            {playersError}
          </Text>
          <Button mt={3} onClick={() => void load()} colorScheme="red" variant="outline">
            Retry
          </Button>
        </Box>
      ) : (
        <PlayersTableView
          model={buildPlayersTableModel(playersResp?.items ?? null)}
          isLoading={!playersResp}
          onSelect={onSelect}
        />
      )}

      {playersResp ? (
        <PaginationBar
          page={page}
          pageSize={pageSize}
          total={playersResp.total}
          onPageChange={(p) => setPage(p)}
          onPageSizeChange={(ps) => {
            setPage(1)
            setPageSize(ps)
          }}
        />
      ) : null}
    </Box>
  )
}

