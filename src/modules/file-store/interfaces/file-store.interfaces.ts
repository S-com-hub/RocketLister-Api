export interface FileUploadResponse {
    file_url: string;
    file_url_slug: string;
}

export interface S3UploadResult {
    Bucket: string;
    Key: string;
    Location: string;
}