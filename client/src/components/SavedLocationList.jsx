import { Link as RouterLink } from 'react-router'
import {
  Box,
  Card,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import HomeIcon from '@mui/icons-material/Home'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import PlaceIcon from '@mui/icons-material/Place'
import { createWeatherPath } from '../utils/location'
import { formatRegion } from '../utils/format'

function SavedLocationList({ locations, homeLocationId, onSetHome, onEdit, onDelete }) {
  return (
    <Card>
      <List disablePadding>
        {locations.map((location, index) => {
          const isHome = location.id === homeLocationId
          const fullName = [location.name, formatRegion(location)].filter(Boolean).join(', ')

          return (
            <ListItem
              key={location.id}
              disablePadding
              divider={index < locations.length - 1}
              sx={{ flexWrap: { xs: 'wrap', sm: 'nowrap' } }}
            >
              <ListItemButton component={RouterLink} to={createWeatherPath(location)} sx={{ flexBasis: '100%' }}>
                <ListItemIcon>
                  <PlaceIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary={location.label ? `${location.name} · ${location.label}` : location.name}
                  secondary={formatRegion(location)}
                />
                {location.group && (
                  <Chip label={location.group.name} size="small" color="secondary" variant="outlined" sx={{ ml: 1 }} />
                )}
              </ListItemButton>

              <Box sx={{ display: 'flex', gap: 0.5, px: 1, ml: { xs: 6, sm: 0 } }}>
                <Tooltip title={isHome ? 'Home location' : 'Set as home location'}>
                  <IconButton
                    aria-label={isHome ? `${fullName} is your home location` : `Set ${fullName} as home location`}
                    aria-pressed={isHome}
                    onClick={() => onSetHome(location)}
                    color={isHome ? 'primary' : 'default'}
                  >
                    {isHome ? <HomeIcon /> : <HomeOutlinedIcon />}
                  </IconButton>
                </Tooltip>
                {onEdit && (
                  <Tooltip title="Edit">
                    <IconButton aria-label={`Edit ${fullName}`} onClick={() => onEdit(location)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="Remove">
                  <IconButton aria-label={`Remove ${fullName} from favourites`} onClick={() => onDelete(location)}>
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </ListItem>
          )
        })}
      </List>
    </Card>
  )
}

export default SavedLocationList
