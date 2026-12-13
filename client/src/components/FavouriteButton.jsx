import { Button } from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import { usePreferences } from '../hooks/usePreferences'

function FavouriteButton({ location }) {
  const { isFavourite, toggleFavourite } = usePreferences()
  const saved = isFavourite(location.id)

  return (
    <Button
      variant={saved ? 'contained' : 'outlined'}
      color="secondary"
      startIcon={saved ? <StarIcon /> : <StarBorderIcon />}
      onClick={() => toggleFavourite(location)}
      sx={{ alignSelf: { xs: 'flex-start', sm: 'center' }, flexShrink: 0 }}
    >
      {saved ? 'Remove from favourites' : 'Add to favourites'}
    </Button>
  )
}

export default FavouriteButton
