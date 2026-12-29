import * as winston from 'winston';
import { utilities } from 'nest-winston';

export const consoleRecord = new winston.transports.Console({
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
});