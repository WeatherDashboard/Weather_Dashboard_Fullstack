import { useState } from 'react'
import { Button, Card, FormControl, InputLabel, MenuItem, Select, TextField } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'

const SORT_OPTIONS = [
  { value: 'name-asc', label: 'Name A–Z' },
  { value: 'name-desc', label: 'Name Z–A' },
  { value: 'createdAt-desc', label: 'Newest first' },
  { value: 'createdAt-asc', label: 'Oldest first' },
  { value: 'country-asc', label: 'Country' },
]

function FavouritesFilters({ search, group, sort, groups, onChange }) {
  const [text, setText] = useState(search)

  const handleSubmit = (event) => {
    event.preventDefault()
    onChange({ search: text.trim() })
  }

  return (
    <Card
      component="form"
      role="search"
      aria-label="Filter favourites"
      noValidate
      onSubmit={handleSubmit}
      sx={{
        display: 'grid',
        gap: 1.5,
        p: { xs: 2, sm: 3 },
        gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr auto' },
        alignItems: 'center',
      }}
    >
      <TextField
        label="Search favourites"
        value={text}
        onChange={(event) => setText(event.target.value)}
        slotProps={{ htmlInput: { maxLength: 100 } }}
        fullWidth
      />
      <FormControl fullWidth>
        <InputLabel id="group-filter-label">Group</InputLabel>
        <Select
          labelId="group-filter-label"
          label="Group"
          value={group}
          onChange={(event) => onChange({ group: event.target.value })}
        >
          <MenuItem value="all">All groups</MenuItem>
          <MenuItem value="none">No group</MenuItem>
          {groups.map((item) => (
            <MenuItem key={item.id} value={String(item.id)}>
              {item.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl fullWidth>
        <InputLabel id="sort-label">Sort by</InputLabel>
        <Select labelId="sort-label" label="Sort by" value={sort} onChange={(event) => onChange({ sort: event.target.value })}>
          {SORT_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Button type="submit" variant="contained" size="large" startIcon={<SearchIcon />} sx={{ height: 56 }}>
        Search
      </Button>
    </Card>
  )
}

export default FavouritesFilters
