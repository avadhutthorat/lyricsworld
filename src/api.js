import axios from "axios";

// The proxy in /proxy, which holds the Musixmatch key
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });
const body = res => res.data.message.body;

export const getTopTracks = () => api.get("/tracks/top").then(res => body(res).track_list);
export const searchTracks = q => api.get("/tracks/search", { params: { q } }).then(res => body(res).track_list);
export const getTrack = id => api.get(`/tracks/${id}`).then(res => body(res).track);
export const getLyrics = id => api.get(`/tracks/${id}/lyrics`).then(res => body(res).lyrics);
