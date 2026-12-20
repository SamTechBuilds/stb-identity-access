import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const UPLOAD_FOLDER = "stb-identity/avatars";

/**
 * Returns signed parameters the browser uses to upload directly to
 * Cloudinary (never through our API, never through our server's memory).
 * The API secret stays server-side; the client only ever sees `signature`.
 */
export function createSignedUploadParams(publicId: string) {
  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign = {
    timestamp,
    folder: UPLOAD_FOLDER,
    public_id: publicId,
    // Restrict to profile-photo-appropriate transforms server-side; the
    // client cannot override these because they're part of the signature.
    allowed_formats: "jpg,png,webp",
  };
  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET!
  );

  return {
    timestamp,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    folder: UPLOAD_FOLDER,
    publicId,
    allowedFormats: paramsToSign.allowed_formats,
  };
}

export async function deleteAvatar(publicId: string) {
  await cloudinary.uploader.destroy(`${UPLOAD_FOLDER}/${publicId}`);
}
