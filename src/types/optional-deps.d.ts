// The S3 storage driver (src/lib/storage/s3.ts) only loads these packages
// at runtime when STORAGE_DRIVER=s3. They are not installed by default,
// so declare them here to keep `tsc` happy without adding the dependency.
// Install for real with:
//   npm i @aws-sdk/client-s3 @aws-sdk/s3-request-presigner

declare module "@aws-sdk/client-s3";
declare module "@aws-sdk/s3-request-presigner";
