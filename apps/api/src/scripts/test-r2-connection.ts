import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3';

import { getR2BucketName, getR2Client } from '../config/storage.js';

async function testR2Connection() {
  const client = getR2Client();
  const bucketName = getR2BucketName();

  const testKey = `connection-tests/test-${Date.now()}.txt`;

  console.log('Testing Cloudflare R2 connection...');

  try {
    // 1. Upload a temporary object
    await client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: testKey,
        Body: 'Connective R2 connection test',
        ContentType: 'text/plain',
      })
    );

    console.log('1. Upload successful');

    // 2. Verify the uploaded object
    const metadata = await client.send(
      new HeadObjectCommand({
        Bucket: bucketName,
        Key: testKey,
      })
    );

    console.log('2. Object verification successful');
    console.log('Content type:', metadata.ContentType);
    console.log('File size:', metadata.ContentLength, 'bytes');

    // 3. Delete the temporary object
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucketName,
        Key: testKey,
      })
    );

    console.log('3. Temporary object deleted');

    console.log('Cloudflare R2 connection test passed!');
  } catch (error) {
    console.error('Cloudflare R2 connection test failed:', error);
    throw error;
  }
}

testR2Connection();
