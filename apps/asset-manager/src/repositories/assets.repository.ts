import { Readable } from 'stream'
import {
  CloudFrontClient,
  CreateInvalidationCommand,
} from '@aws-sdk/client-cloudfront'
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommandOutput,
  GetObjectCommand,
  DeleteObjectsCommand,
} from '@aws-sdk/client-s3'
import { v4 as uuidv4 } from 'uuid'
import { config } from '../config'

type UploadParams = {
  files?: { [key: string]: Express.Multer.File[] }
  uuid: string
}

const s3Client = new S3Client({})
const cloudFrontClient = new CloudFrontClient({})

export const uploadToS3 = async (
  Bucket: string,
  Key: string,
  Body: Buffer,
  ContentType: string
) => {
  const params = {
    Bucket,
    Key,
    Body,
    ContentType,
  }
  const command = new PutObjectCommand(params)
  return s3Client.send(command)
}

const parseS3responseToString = (
  s3Response: GetObjectCommandOutput
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const responseDataChunks: Buffer[] = []
    const stream = s3Response.Body as Readable
    stream.once('error', (err) => reject(err))
    stream.on('data', (chunk) => responseDataChunks.push(chunk))
    stream.once('end', () =>
      resolve(Buffer.concat(responseDataChunks).toString())
    )
  })
}

const getManifestFile = async (clientManifestKey: string) => {
  const clientManifestCommand = new GetObjectCommand({
    Bucket: config.assetsBucketName,
    Key: clientManifestKey,
  })
  const clientManifest = await s3Client.send(clientManifestCommand)
  return JSON.parse(await parseS3responseToString(clientManifest))
}

const invalidateDistribution = async (clientUuid: string) => {
  // Create CloudFront invalidation
  const invalidationParams = {
    DistributionId: config.futurepassCdnDistributionId,
    InvalidationBatch: {
      Paths: {
        Quantity: 1,
        Items: [`/futurepass/${clientUuid}/*`],
      },
      CallerReference: uuidv4(),
    },
  }

  const invalidationCommand = new CreateInvalidationCommand(invalidationParams)
  await cloudFrontClient.send(invalidationCommand)
}

export const handleUpload = async ({ files, uuid }: UploadParams) => {
  try {
    const manifestUrls: { [key: string]: string } = {}
    const uploadPromises: Promise<void>[] = []

    if (files) {
      Object.keys(files).map(async (key) => {
        const promises = files[key].map(async (file) => {
          let assetType = ''
          if (['image/png', 'image/jpeg'].includes(file.mimetype)) {
            assetType = 'images'
          }
          if ('font/ttf' == file.mimetype) {
            assetType = 'fonts'
          }
          if ('application/json' == file.mimetype) {
            assetType = 'contents'
          }
          if ('text/css' == file.mimetype) {
            assetType = 'css'
          }
          if (!assetType) {
            return
          }
          const s3Key = `futurepass/${uuid}/assets/${assetType}/${file.originalname}`
          const contentType = file.mimetype
          console.log('s3Key =>', s3Key)
          uploadPromises.push()
          await uploadToS3(
            config.assetsBucketName,
            s3Key,
            file.buffer,
            contentType
          )
          manifestUrls[
            `${assetType}/${file.originalname}`
          ] = `${config.futurepassCdn}/${s3Key}`
        })
        uploadPromises.push(...promises)
      })
    }

    if (!uploadPromises.length) {
      console.log('No files - skip operation')
      return
    }

    await Promise.all(uploadPromises)

    // Update or create client manifest
    const clientManifestKey = `futurepass/${uuid}/assets/manifest.json`
    try {
      const clientManifestContent = await getManifestFile(clientManifestKey)
      const newManifest = {
        files: {
          ...clientManifestContent.files,
          ...manifestUrls,
        },
      }

      console.log('update manifest', newManifest)
      await uploadToS3(
        config.assetsBucketName,
        clientManifestKey,
        Buffer.from(JSON.stringify(newManifest)),
        'application/json'
      )
    } catch (error) {
      console.log('new manifest url', manifestUrls)
      // If the manifest does not exist, create a new one
      await uploadToS3(
        config.assetsBucketName,
        clientManifestKey,
        Buffer.from(JSON.stringify({ files: manifestUrls })),
        'application/json'
      )
    }

    await invalidateDistribution(uuid)
  } catch (error) {
    console.log(error)
  }
}

export const handleDelete = async (fileNames: string[], uuid: string) => {
  try {
    const clientManifestKey = `futurepass/${uuid}/assets/manifest.json`
    const clientManifestContent = await getManifestFile(clientManifestKey)

    const deleteParams = {
      Bucket: config.assetsBucketName,
      Delete: {
        Objects: fileNames.map((Key) => {
          const value = clientManifestContent['files'][Key]
          if (!value) {
            throw new Error(`Key ${Key} doesn't exist in manifest file`)
          }
          const keyToDelete = value
            .replace(
              new RegExp('\\b' + `${config.futurepassCdn}/` + '\\b', 'g'),
              ''
            )
            .trim()
          /* eslint-disable-next-line @typescript-eslint/no-dynamic-delete */
          delete clientManifestContent['files'][Key]
          return {
            Key: keyToDelete,
          }
        }),
      },
    }

    const deleteCommand = new DeleteObjectsCommand(deleteParams)

    await s3Client.send(deleteCommand)
    await uploadToS3(
      config.assetsBucketName,
      clientManifestKey,
      Buffer.from(JSON.stringify(clientManifestContent)),
      'application/json'
    )
    await invalidateDistribution(uuid)
    console.log('deleted items', deleteParams.Delete.Objects)
    console.log('updated manifest', clientManifestContent)
  } catch (error) {
    console.log(error)
  }
}
