const nextConfig = {
    async headers() {
        return [{
            source: "/sw.js",
            headers: [{ key: "Cache-Control", value: "no-cache" }]
        }];
    },
    async rewrites() {
        return [
            { source: "/", destination: "/index.html" },
            { source: "/login", destination: "/index.html" },
            { source: "/admin", destination: "/index.html" },
            { source: "/moderation", destination: "/index.html" },
        ];
    },
};
export default nextConfig;
