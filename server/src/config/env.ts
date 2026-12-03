import dotenv from "dotenv";

dotenv.config();

function getEnvValue(name: string){
    let value = process.env?.[name];

    if(!value){
        throw new Error(`Missing required environment variable: ${name}`);
    }

    return value;
}

const env = {
    port: Number(getEnvValue('PORT')),
    clientOrigin: getEnvValue('CLIENT_ORIGIN'),
    connectionString: getEnvValue('CONNECTION_STRING'),
    jwtAccessSecret: getEnvValue('JWT_ACCESS_SECRET'),
    geminiApiKey: getEnvValue('GEMINI_API_KEY')
}

export default env;