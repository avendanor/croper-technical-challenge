# Development Dockerfile for the Angular frontend (ng serve + hot reload).
FROM node:22-alpine

WORKDIR /usr/src/app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

EXPOSE 4200

# --host 0.0.0.0 to expose outside the container.
# --poll because file-watching over the Docker bind-mount (macOS) is unreliable.
CMD ["npm", "run", "start", "--", "--host", "0.0.0.0", "--poll", "2000"]
