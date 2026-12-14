import { createApp } from './app.js'

const port = Number(process.env.PORT ?? 3000)
const app = createApp()

const server = app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
})

function shutdown(signal) {
  console.log(`${signal} received, closing the server`)
  server.close(() => process.exit(0))
}

process.once('SIGINT', () => shutdown('SIGINT'))
process.once('SIGTERM', () => shutdown('SIGTERM'))
