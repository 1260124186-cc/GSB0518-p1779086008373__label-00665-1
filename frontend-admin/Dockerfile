# Build Stage
FROM node:18-alpine AS builder

WORKDIR /app

COPY package.json ./
# Create a lock file if it doesn't exist to prevent install errors
RUN npm install

COPY . .

RUN npm run build

# Production Stage
FROM nginx:alpine

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy static assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom nginx config if needed (optional, using default here)
# COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
