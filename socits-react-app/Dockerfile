FROM node:18-alpine AS base

WORKDIR /app
# Copy package files
COPY yarn.lock package.json ./
COPY . . 
RUN yarn install
RUN yarn next build
# Expose port
EXPOSE 3000
CMD ["yarn","run","start"] 
