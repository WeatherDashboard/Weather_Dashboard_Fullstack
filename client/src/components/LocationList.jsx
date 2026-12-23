import { Link as RouterLink } from 'react-router'
import { Card, Chip, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material'
import PlaceIcon from '@mui/icons-material/Place'
import { createWeatherPath } from '../utils/location'
import { formatPopulation, formatRegion } from '../utils/format'

function LocationList({ locations }) {
  return (
    <Card>
      <List disablePadding>
        {locations.map((location, index) => (
          <ListItem key={location.id} disablePadding divider={index < locations.length - 1}>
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
