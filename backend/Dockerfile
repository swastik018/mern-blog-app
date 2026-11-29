# Backend Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy application source code
COPY src/ ./src/

# Expose the backend port
EXPOSE 5000

# Start the application
CMD ["node", "src/index.js"]
