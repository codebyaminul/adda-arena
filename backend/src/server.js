// Starts the server. Read app.js next.
import app from './app.js'

const port = process.env.PORT || 5000
app.listen(port, '127.0.0.1', () => console.log(`Server is running on http://localhost:${port}`))
