import * as winston from 'winston';

export const logRecordFile = new winston.transports.File({
    //log 기록 남기기
    filename: 'logs/bulletinboard.log',
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
    ),
});