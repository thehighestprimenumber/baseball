import { Button, ButtonGroup, HStack, Select, Spacer, Text } from '@chakra-ui/react'
import { PAGE_SIZE_OPTIONS } from '@netgym/shared'

export function PaginationBar(props: {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}) {
  const { page, pageSize, total, onPageChange, onPageSizeChange } = props
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  return (
    <HStack mt={4} spacing={3} bg="white" borderWidth="1px" borderColor="gray.200" rounded="lg" p={3}>
      <Text fontSize="sm" color="gray.600">
        Showing {start}–{end} of {total}
      </Text>
      <Spacer />
      <HStack spacing={2}>
        <Text fontSize="sm" color="gray.600">
          Page size
        </Text>
        <Select
          size="sm"
          w="96px"
          bg="white"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {PAGE_SIZE_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Select>
      </HStack>
      <ButtonGroup size="sm" variant="outline">
        <Button onClick={() => onPageChange(Math.max(1, page - 1))} isDisabled={page <= 1}>
          Prev
        </Button>
        <Button onClick={() => onPageChange(Math.min(totalPages, page + 1))} isDisabled={page >= totalPages}>
          Next
        </Button>
      </ButtonGroup>
    </HStack>
  )
}

