import WbSunnyIcon from '@mui/icons-material/WbSunny'
import BedtimeIcon from '@mui/icons-material/Bedtime'
import WbCloudyIcon from '@mui/icons-material/WbCloudy'
import CloudIcon from '@mui/icons-material/Cloud'
import FoggyIcon from '@mui/icons-material/Foggy'
import GrainIcon from '@mui/icons-material/Grain'
import UmbrellaIcon from '@mui/icons-material/Umbrella'
import AcUnitIcon from '@mui/icons-material/AcUnit'
import ThunderstormIcon from '@mui/icons-material/Thunderstorm'
import HelpIcon from '@mui/icons-material/Help'
import { getWeatherInfo } from '../utils/weather'

const icons = {
  clear: { Icon: WbSunnyIcon, color: '#f59e0b' },
  'partly-cloudy': { Icon: WbCloudyIcon, color: '#38bdf8' },
  cloudy: { Icon: CloudIcon, color: '#64748b' },
  fog: { Icon: FoggyIcon, color: '#94a3b8' },
  drizzle: { Icon: GrainIcon, color: '#60a5fa' },
  rain: { Icon: UmbrellaIcon, color: '#2563eb' },
  snow: { Icon: AcUnitIcon, color: '#06b6d4' },
  thunderstorm: { Icon: ThunderstormIcon, color: '#8b5cf6' },
  unknown: { Icon: HelpIcon, color: '#9ca3af' },
}

const clearNight = { Icon: BedtimeIcon, color: '#818cf8' }

function WeatherIcon({ code, isDay = true, sx }) {
  const { type } = getWeatherInfo(code)
  const { Icon, color } = type === 'clear' && !isDay ? clearNight : icons[type]

  return <Icon aria-hidden="true" sx={{ color, ...sx }} />
}

export default WeatherIcon
