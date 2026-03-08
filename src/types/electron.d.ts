declare global {
    interface Window {
        electron: {
            openDirectory: () => Promise<string | null>;
            listFiles: (dirPath: string) => Promise<string[]>;
            readFile: (filePath: string) => Promise<string | null>;
            saveFile: (filePath: string, base64Data: string) => Promise<boolean>;
        };
    }
}

export { };
