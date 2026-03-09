export class FileUtils {
    public async getS3UrlSlug(url: string, searchTerm: string) {
        let index = url.indexOf(searchTerm);
        if (index !== -1) {
            return '.' + url.substring(index + searchTerm.length);
        } else {
            console.error('Search term not found for url slug')
        }
    }
}