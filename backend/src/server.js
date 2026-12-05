// Ponto de entrada da API.
import 'dotenv/config'
import { criarApp } from './app.js'

const PORT = process.env.PORT || 3000
const app = criarApp()

app.listen(PORT, () => {
  console.log(`API Empório da Prata rodando em http://localhost:${PORT}`)
})
