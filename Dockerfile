# Build
FROM node:22-alpine AS build
WORKDIR /app

# Copy file khai báo dependency trước để tận dụng cache layer
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Biến VITE_* được nướng vào bundle lúc buil, không đọc được lúc runtime
ARG BUILD_MODE=production
RUN npx tsc -b && npx vite build --mode ${BUILD_MODE}

# ---------- Stage 2: serve ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html


EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost/ >/dev/null || exit 1
CMD ["nginx", "-g", "daemon off;"]