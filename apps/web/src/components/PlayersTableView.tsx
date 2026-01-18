import { Box, Skeleton, Table, Tbody, Td, Th, Thead, Tr, Text } from '@chakra-ui/react'
import type { PlayersTableModel } from './playersTableModel'

export function PlayersTableView(props: {
  model: PlayersTableModel
  isLoading: boolean
  onSelect: (id: string) => void
}) {
  const { model, isLoading, onSelect } = props

  return (
    <Box bg="white" borderWidth="1px" borderColor="gray.200" rounded="lg" overflow="auto">
      <Table variant="simple">
        <Thead bg="gray.50">
          <Tr>
            {model.columns.map((c) => (
              <Th key={c.key} whiteSpace="nowrap" isNumeric={c.isNumeric}>
                {c.label}
              </Th>
            ))}
          </Tr>
        </Thead>
        <Tbody>
          {isLoading
            ? Array.from({ length: 10 }).map((_, i) => (
                <Tr key={i}>
                  {model.columns.map((c) => (
                    <Td key={c.key}>
                      <Skeleton height="16px" />
                    </Td>
                  ))}
                </Tr>
              ))
            : model.rows.map((r) => (
                <Tr key={r.id} _hover={{ bg: 'gray.50', cursor: 'pointer' }} onClick={() => onSelect(r.id)}>
                  {r.values.map((v, idx) => {
                    const col = model.columns[idx]
                    return (
                      <Td key={col.key} whiteSpace="nowrap" isNumeric={col.isNumeric}>
                        {v.trim() ? (
                          <Text
                            fontFamily={col.key === 'Player name' ? undefined : 'mono'}
                            fontWeight={col.key === 'Player name' ? 'semibold' : undefined}
                          >
                            {v}
                          </Text>
                        ) : (
                          '—'
                        )}
                      </Td>
                    )
                  })}
                </Tr>
              ))}
        </Tbody>
      </Table>
    </Box>
  )
}

