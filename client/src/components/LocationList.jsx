import { Link as RouterLink } from 'react-router'
import {
  Card,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import PlaceIcon from '@mui/icons-material/Place'
import DeleteIcon from '@mui/icons-material/Delete'
import { createWeatherPath } from '../utils/location'
import { formatPopulation, formatRegion } from '../utils/format'

function LocationList({ locations, onRemove }) {
  return (
    <Card>
      <List disablePadding>
        {locations.map((location, index) => (
          <ListItem
            key={location.id}
            disablePadding
            divider={index < locations.length - 1}
            secondaryAction={
              onRemove && (
                <IconButton
                  edge="end"
                  aria-label={`Remove ${[location.name, formatRegion(location)].filter(Boolean).join(', ')} from favourites`}
                  onClick={() => onRemove(location.id)}
                >
                  <DeleteIcon />
                </IconButton>
              )
            }
          >
            <ListItemButton component={RouterLink} to={createWeatherPath(location)}>
              <ListItemIcon>
                <PlaceIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={location.name}
                secondary={[formatRegion(location), formatPopulation(location.population)]
                  .filter(Boolean)
                  .join(' · ')}
              />
              {location.countryCode && (
                <Chip label={location.countryCode} size="small" variant="outlined" sx={{ ml: 1 }} />
              )}
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Card>
  )
}

export default LocationList
