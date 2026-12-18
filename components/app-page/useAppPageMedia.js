import { useState, useEffect } from 'react';
import clientApi from '../../apiService/clientApi';
import urls from '../../apiService/urls';

// Videos hosted on Cloudflare R2. These slots always play these files, whatever the admin
// rows say (the admin rows' files live on a server disk and can go missing); the admin's
// poster images and every other slot still come from the API.
const R2 = 'https://pub-1d51373d7577407b807456854c9d12eb.r2.dev';
const R2_VIDEOS = {
    home_hero: `${R2}/superbae-final.mp4`,
    app_hero: `${R2}/Superbae.mp4`,
    shop_stationery: `${R2}/stationery.mp4`,
    shop_accessories: `${R2}/accessories.mp4`,
    shop_home_decor: `${R2}/home-decor.mp4`,
    shop_dress: `${R2}/dress.mp4`,
};

// Each R2 slot becomes one video item, keeping the first admin poster for that slot
const withR2Videos = (data = {}) => {
    const merged = { ...data };
    Object.entries(R2_VIDEOS).forEach(([key, video_url]) => {
        const poster_url = (data[key] || []).find((m) => m.poster_url)?.poster_url || null;
        merged[key] = [{ section_key: key, video_url, poster_url, image_url: null }];
    });
    return merged;
};

// Returns the grouped app-page media map from the admin API.
// Shape: { app_hero: [...], me: [...], trackers: [...], ... }
// Starts with the R2 video slots filled so heroes don't wait on the API; components fall back
// to their bundled static assets when any other section_key is missing or empty.
let _cache = null;
let _promise = null;
const INITIAL = withR2Videos();

export default function useAppPageMedia() {
    const [media, setMedia] = useState(_cache || INITIAL);

    useEffect(() => {
        if (_cache) return;
        if (!_promise) {
            _promise = clientApi.get(urls.appPageMedia)
                .then((res) => {
                    _cache = withR2Videos(res.data && typeof res.data === 'object' ? res.data : {});
                    return _cache;
                })
                .catch(() => {
                    _cache = INITIAL;
                    return _cache;
                });
        }
        let live = true;
        _promise.then((data) => { if (live) setMedia(data); });
        return () => { live = false; };
    }, []);

    return media;
}
