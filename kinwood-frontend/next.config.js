module.exports = {
  devIndicators:false,
  turbopack:{root:__dirname,rules:{"*.css":{loaders:["@tailwindcss/turbopack"],as:"*.css"}}},
  // Locally the API runs on :8081 and is proxied. On Vercel /api is served by pages/api.
  async rewrites(){
    return process.env.VERCEL ? [] : {beforeFiles:[{source:"/api/:path*",destination:"http://127.0.0.1:8081/:path*"}]};
  }
};
