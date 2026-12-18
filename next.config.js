const path = require("path");

module.exports = {
    // Same option as the shop's next.config.js: lets a test build go to another folder so it
    // never overwrites the .next folder a running `npm run dev` is using.
    distDir: process.env.NEXT_DIST_DIR || ".next",
    webpack(config) {
        config.resolve.alias["@"] = path.resolve(__dirname);
        // Same as the HOME site: Next 10 (webpack 4) cannot parse the real @studio-freight/lenis ESM
        // build, so the app page's smooth scroll uses the small Lenis-compatible shim in vendor/.
        config.resolve.alias["@studio-freight/lenis"] = path.resolve(__dirname, "vendor/lenis-shim.js");
        return config;
    },
    async redirects() {
        return [
            // Old HOME-site addresses of the app page (/in/app, /us/app, ...) land on the APP home
            { source: "/:country([a-z]{2})/app", destination: "/", permanent: false },
        ];
    },
};
