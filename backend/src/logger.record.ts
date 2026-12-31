import { WinstonModule, utilities } from 'nest-winston';
import * as winston from 'winston';

export const logger = WinstonModule.createLogger({
    transports: [
        new winston.transports.Console({
            level: 'info',
            format: winston.format.combine(
                winston.format.timestamp(),
                utilities.format.nestLike('Bulletin Board', {
                    colors: true,
                    prettyPrint: true,
                    processId: true,
                    appName: true,
                }),
            ),
        }),
        new winston.transports.File({
            //log 기록 남기기
            filename: 'logs/bulletinboard.log',
            level: 'info',
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json(),
            ),
        }),
    ]
});