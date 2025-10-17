# Use Alpine for small image size
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy only package files first (for caching install step)
COPY package*.json ./

# Install dependencies *inside* the container (native to Alpine)
RUN npm install

# Now copy the full source code
COPY . .

# Expose Nuxt port
EXPOSE 3000

# Start in dev mode (use 'start' for production)
CMD ["npm", "run", "dev"]
