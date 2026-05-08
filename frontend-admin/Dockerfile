# Stage 1: Build environment
FROM alpine:latest AS builder

WORKDIR /app

# Install necessary tools for potential build steps
RUN apk add --no-cache \
    nodejs \
    npm \
    || true

# Copy source files
COPY src/ ./src/
# Create reference_html directory
RUN mkdir -p ./reference_html

# Prepare distribution directory
RUN mkdir -p dist && \
    cp -r src/* dist/ && \
    if [ -d "reference_html" ] && [ "$(ls -A reference_html)" ]; then \
        cp -r reference_html dist/reference_html; \
    fi

# Stage 2: Production environment
# Using nginx:alpine which supports multi-arch (AMD64/ARM64)
FROM nginx:alpine

# Install wget for health check
RUN apk add --no-cache wget

# Remove default configuration
RUN rm -f /etc/nginx/conf.d/default.conf

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy static files from build stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Create reference_html directory if it doesn't exist (for volume mount)
RUN mkdir -p /usr/share/nginx/html/reference_html

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
