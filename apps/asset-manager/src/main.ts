import express from 'express'
import multer from 'multer'
import { handleUpload, handleDelete } from './repositories'

const host = process.env.HOST ?? 'localhost'
const port = process.env.PORT ? Number(process.env.PORT) : 3000

const app = express()

app.use(express.json())

const upload = multer({ storage: multer.memoryStorage() })

app.post(
  '/customer/:uuid/assets',
  upload.fields([
    { name: 'fonts', maxCount: 10 },
    { name: 'images', maxCount: 10 },
    { name: 'content', maxCount: 10 },
    { name: 'css', maxCount: 10 },
  ]),
  async (req, res) => {
    const { uuid } = req.params
    const files = req.files as { [fieldname: string]: Express.Multer.File[] }
    await handleUpload({
      files,
      uuid,
    })
    res.send(true)
  }
)

app.delete('/customer/:uuid/assets', async (req, res) => {
  const { uuid } = req.params
  const { fileNames } = req.body
  await handleDelete(fileNames, uuid)
  res.send(true)
})

app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`)
})
