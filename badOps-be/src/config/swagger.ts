import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "BadmiOps API Documentation",
      version: "1.0.0",
      description: "Hệ thống API quản lý cầu lông",
    },
    servers: [
      {
        url: "http://localhost:5000/api",
        description: "Local Development Server",
      },
    ],
  },
  // Quét comment JSDoc trong tất cả các file routes
  apis: ["./src/docs/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
