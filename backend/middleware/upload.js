import multer from 'multer'
import path from 'path'

const makeUploader = ({ allowed, maxSize, message }) =>
  multer({
    storage: multer.memoryStorage(), // keep in memory, then send to Cloudinary
    limits: { fileSize: maxSize, files: 1 },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase()
      // Both the file type and the extension must match
      if (allowed[file.mimetype]?.includes(ext)) return cb(null, true)
      const error = new Error(message)
      error.statusCode = 400
      cb(error)
    },
  })

export const uploadPhoto = makeUploader({
  allowed: {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
  },
  maxSize: 2 * 1024 * 1024, // 2 MB
  message: 'Photo must be a JPG, PNG or WEBP image',
}).single('photo')

export const uploadResume = makeUploader({
  allowed: {
    'application/pdf': ['.pdf'],
    'application/msword': ['.doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  },
  maxSize: 5 * 1024 * 1024, // 5 MB
  message: 'Resume must be a PDF, DOC or DOCX file',
}).single('resume')

export const uploadLogo = makeUploader({
  allowed: {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
  },
  maxSize: 2 * 1024 * 1024, // 2 MB
  message: 'Logo must be a JPG, PNG or WEBP image',
}).single('logo')