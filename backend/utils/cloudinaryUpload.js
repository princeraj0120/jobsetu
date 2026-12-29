import cloudinary from '../config/cloudinary.js'

// Sends a file (kept in memory by multer) to Cloudinary
export const uploadBuffer = (buffer, options) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(options, (error, result) => (error ? reject(error) : resolve(result)))
      .end(buffer)
  })

// Deletes an old file so we don't pile up unused files
export const deleteFile = async (publicId, resourceType = 'image') => {
  if (!publicId) return
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType })
  } catch (error) {
    console.error('Cloudinary delete failed:', error.message)
  }
}