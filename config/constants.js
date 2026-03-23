import dotenv from 'dotenv';
dotenv.config();

const constants = {
    'APP_NAME': process.env.APP_NAME,
    'PER_PAGE': 10,
    'IS_PRODUCTION': false,
    'API_BASE_URL': process.env.BASE_URL,
    'WEBSITE_BASE_URL': process.env.WEBSITE_BASE_URL,
    'ADMIN_BASE_URL': process.env.ADMIN_BASE_URL,
    'API_BASE': process.env.API_BASE,
    'BASE_URL': process.env.AWS_S3_BASE_URL,

    'DOC_USERNAME': process.env.DOC_USERNAME,
    'DOC_PASSWORD': process.env.DOC_PASSWORD,

    'ENCRYPTION_BYPASS': false,

    'PUBLICURL': process.env.PUBLIC_URL
};

export default constants;