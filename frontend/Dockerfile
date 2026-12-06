#-----------stage 1------------------

#download the base image
FROM node:20-alpine AS build

#create a working directory
WORKDIR /app

#copy package
COPY package.json ./

#create project
RUN npm install

#copy all code from local to docker runner
COPY . .

#pass build-time env vars for Vite/frontend build
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY

ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

#build the code
RUN npm run build

#-------------stage 2-----------------

#download nginx image
FROM nginx:alpine

#copy config for reverse proxy
COPY nginx.conf /etc/nginx/conf.d/default.conf

#copy built dist from node stage 1
COPY --from=build /app/dist /usr/share/nginx/html

#expose port
EXPOSE 100
