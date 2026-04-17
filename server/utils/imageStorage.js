import { Client as MinioClient } from 'minio';

import cloudinary from '../config/cloudinary.js';

const getRuntimeStorageConfig = () => {
  const provider = (process.env.STORAGE_PROVIDER || 'cloudinary').toLowerCase();

  const minioConfig = {
    endPoint: process.env.MINIO_ENDPOINT,
    port: Number(process.env.MINIO_PORT || 9000),
    useSSL: process.env.MINIO_USE_SSL === 'true',
    accessKey: process.env.MINIO_ACCESS_KEY,
    secretKey: process.env.MINIO_SECRET_KEY,
    bucket: process.env.MINIO_BUCKET || 'skillbarter-media',
    publicUrl:
      process.env.MINIO_PUBLIC_URL ||
      `${process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http'}://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT || 9000}`,
    publicBucket: process.env.MINIO_PUBLIC_BUCKET !== 'false',
  };

  const hasCloudinaryCredentials =
    Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
    Boolean(process.env.CLOUDINARY_API_KEY) &&
    Boolean(process.env.CLOUDINARY_API_SECRET);

  const hasMinioCredentials =
    Boolean(minioConfig.endPoint) && Boolean(minioConfig.accessKey) && Boolean(minioConfig.secretKey);

  return {
    provider,
    minioConfig,
    hasCloudinaryCredentials,
    hasMinioCredentials,
  };
};

const createMinioClient = (minioConfig) =>
  new MinioClient({
    endPoint: minioConfig.endPoint,
    port: minioConfig.port,
    useSSL: minioConfig.useSSL,
    accessKey: minioConfig.accessKey,
    secretKey: minioConfig.secretKey,
  });

const mimeToExtension = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const parseImageDataUri = (imageBase64) => {
  if (typeof imageBase64 !== 'string' || imageBase64.trim().length === 0) {
    throw new Error('imageBase64 is required');
  }

  const match = imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Image must be a valid base64 data URL (data:image/...;base64,...)');
  }

  const [, mimeType, encoded] = match;
  const buffer = Buffer.from(encoded, 'base64');
  if (!buffer.length) {
    throw new Error('Uploaded image data is empty');
  }

  return { mimeType, buffer };
};

const ensureMinioBucket = async (minioClient, minioConfig) => {
  const exists = await minioClient.bucketExists(minioConfig.bucket);
  if (!exists) {
    await minioClient.makeBucket(minioConfig.bucket);
  }

  if (minioConfig.publicBucket) {
    const publicReadPolicy = {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: { AWS: ['*'] },
          Action: ['s3:GetObject'],
          Resource: [`arn:aws:s3:::${minioConfig.bucket}/*`],
        },
      ],
    };

    await minioClient.setBucketPolicy(minioConfig.bucket, JSON.stringify(publicReadPolicy));
  }
};

const uploadToMinio = async ({ imageBase64, userId, minioConfig }) => {
  const { mimeType, buffer } = parseImageDataUri(imageBase64);
  const extension = mimeToExtension[mimeType] || 'bin';
  const objectName = `profiles/user-${userId}-${Date.now()}.${extension}`;

  const minioClient = createMinioClient(minioConfig);

  await ensureMinioBucket(minioClient, minioConfig);

  await minioClient.putObject(minioConfig.bucket, objectName, buffer, buffer.length, {
    'Content-Type': mimeType,
  });

  return {
    provider: 'minio',
    secureUrl: `${minioConfig.publicUrl}/${minioConfig.bucket}/${objectName}`,
  };
};

const uploadToCloudinary = async ({ imageBase64, userId, hasCloudinaryCredentials }) => {
  if (!hasCloudinaryCredentials) {
    throw new Error('Cloudinary credentials are missing. Set CLOUDINARY_* environment variables.');
  }

  const uploadResult = await cloudinary.uploader.upload(imageBase64, {
    folder: 'skill-barter/profiles',
    public_id: `user-${userId}-${Date.now()}`,
    overwrite: true,
    resource_type: 'image',
  });

  return {
    provider: 'cloudinary',
    secureUrl: uploadResult.secure_url,
  };
};

export const uploadProfileImageToStorage = async ({ imageBase64, userId }) => {
  const { provider, minioConfig, hasCloudinaryCredentials, hasMinioCredentials } =
    getRuntimeStorageConfig();

  if (provider === 'minio') {
    if (!hasMinioCredentials) {
      throw new Error('MinIO is selected but MINIO_* credentials are incomplete.');
    }

    return uploadToMinio({ imageBase64, userId, minioConfig });
  }

  if (provider === 'cloudinary') {
    return uploadToCloudinary({ imageBase64, userId, hasCloudinaryCredentials });
  }

  if (provider === 'auto') {
    if (hasMinioCredentials) {
      return uploadToMinio({ imageBase64, userId, minioConfig });
    }

    return uploadToCloudinary({ imageBase64, userId, hasCloudinaryCredentials });
  }

  throw new Error('Unsupported STORAGE_PROVIDER. Use minio, cloudinary, or auto.');
};