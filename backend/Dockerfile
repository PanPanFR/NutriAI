# Use Node.js base image
FROM node:18-slim

# Set working directory inside the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Run the application when the container starts
CMD [ "node", "server.js" ]