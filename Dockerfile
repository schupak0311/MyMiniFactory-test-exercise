# Development Dockerfile for Medusa
FROM node:20-alpine

# Set working directory
WORKDIR /server

# Copy package files and yarn config (including Yarn Berry release)
COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn ./.yarn

# Copy source code first (Yarn Berry workspace needs full context)
COPY . .

# Install all dependencies using yarn
RUN yarn install

# Expose the port Medusa runs on
EXPOSE 9000

# Start with migrations and then the development server
ENTRYPOINT ["./start.sh"]