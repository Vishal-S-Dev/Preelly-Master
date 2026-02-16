import { useEffect, useState } from 'react';
import { createThumbnail } from 'react-native-create-thumbnail';
import * as FileSystem from 'expo-file-system'; // if not using Expo, remove caching check

export const useVideoThumbnail = (videoUrl) => {
    const [thumbnail, setThumbnail] = useState(null);

    useEffect(() => {
        if (!videoUrl) return;

        let isMounted = true;

        const generateThumbnail = async () => {
            try {
                // Create deterministic cache file name
                const fileName = videoUrl.split('/').pop()?.replace(/\W/g, '') + '.jpg';
                const localPath = `${FileSystem.cacheDirectory}${fileName}`;

                // Check cache first
                const fileInfo = await FileSystem.getInfoAsync(localPath);
                if (fileInfo.exists) {
                    if (isMounted) setThumbnail(localPath);
                    return;
                }

                // Generate thumbnail
                const { path } = await createThumbnail({
                    url: videoUrl,
                    timeStamp: 1000, // 1 sec gives better frame than 0
                });

                // Save to cache
                await FileSystem.copyAsync({ from: path, to: localPath });

                if (isMounted) setThumbnail(localPath);
            } catch (e) {
                console.log('Thumbnail generation failed:', e);
            }
        };

        generateThumbnail();

        return () => {
            isMounted = false;
        };
    }, [videoUrl]);

    return thumbnail;
};
