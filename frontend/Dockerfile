FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
# Docker kan återanvända de installerade paketen när bara källkoden ändras.
RUN npm ci
COPY . .
CMD ["npm", "start"]
