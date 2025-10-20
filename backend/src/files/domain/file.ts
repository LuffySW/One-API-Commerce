import { ApiProperty } from '@nestjs/swagger';
import { Allow } from 'class-validator';
import { Transform } from 'class-transformer';
import fileConfig from '../config/file.config';
import { FileConfig, FileDriver } from '../config/file-config.type';

import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { AppConfig } from '../../config/app-config.type';
import appConfig from '../../config/app.config';

export class FileType {
  @ApiProperty({
    type: String,
    example: 'cbcfa8b8-3a25-4adb-a9c6-e325f0d0f3ae',
  })
  @Allow()
  id: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/path/to/file.jpg',
  })
  @Transform(
    ({ value }) => {
      const fileConfigValue = fileConfig() as FileConfig;
      const appConfigValue = appConfig() as AppConfig;
      
      if (fileConfigValue.driver === FileDriver.LOCAL) {
        return appConfigValue.backendDomain + value;
      } else if (
        [FileDriver.S3_PRESIGNED, FileDriver.S3].includes(
          fileConfigValue.driver,
        )
      ) {
        const s3 = new S3Client({
          region: fileConfigValue.awsS3Region ?? '',
          credentials: {
            accessKeyId: fileConfigValue.accessKeyId ?? '',
            secretAccessKey: fileConfigValue.secretAccessKey ?? '',
          },
        });

        const command = new GetObjectCommand({
          Bucket: fileConfigValue.awsDefaultS3Bucket ?? '',
          Key: value,
        });

        return getSignedUrl(s3, command, { expiresIn: 3600 });
      }

      return value;
    },
    {
      toPlainOnly: true,
    },
  )
  path: string;
}
