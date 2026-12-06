#-----------stage 1------------------

#downalod the base image
FROM node:20-alpine AS build

#create a working directory
WORKDIR /app

#copy package
COPY package.json ./

#create project
RUN npm install

#copy all code from local to docker runnner
COPY . .

#build the code
RUN npm run build

#-------------stage 2-----------------

#download nginx image
FROM nginx:alpine

#copy config for reverse proxy
COPY nginx.conf /etc/nginx/conf.d/default.conf

#copt apt from node stage 1
COPY --from=build /app/dist /usr/share/nginx/html

#expose port
EXPOSE 100

