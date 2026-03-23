import { S3Client } from "@aws-sdk/client-s3";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

const s3 = new S3Client({
    region: process.env.AWS_REGION_NAME,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});

export const getPresignedUrl = async (request) => {
    console.log('request :', request);
    try {

        // const request = await middleware.decryptionResponse(req);

        const { file_name, file_type, upload_folder } = request;

        if (!file_name || !file_type || !upload_folder) {
            return null
        }

        const key = `${upload_folder}/${file_name}`;

        const command = new PutObjectCommand({
            Bucket: process.env.AWS_STORAGE_BUCKET_NAME,
            Key: key,
            ContentType: file_type,
        });

        const uploadUrl = await getSignedUrl(s3, command, {
            expiresIn: 60, // 1 minute
        });

        const response = {
            uploadUrl,
            fileKey: key,
            fileName: file_name
        };

        return response

    } catch (error) {
        console.log('error :', error);
        return null
    }
};


