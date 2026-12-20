module.exports = {
  devIndicators:false,
  turbopack:{root:__dirname,rules:{"*.css":{loaders:["@tailwindcss/turbopack"],as:"*.css"}}},
  async rewrites(){
    return [{source:"/api/:path*",destination:"http://127.0.0.1:8081/:path*"}];
  }
};
