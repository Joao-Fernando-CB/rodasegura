FROM php:8.3-fpm-alpine

RUN apk add --no-cache nginx sqlite-dev \
    && docker-php-ext-install pdo pdo_sqlite pdo_mysql \
    && mkdir -p /run/nginx /var/www/html/db

WORKDIR /var/www/html
COPY . /var/www/html

COPY nginx.conf /etc/nginx/http.d/default.conf

RUN chown -R www-data:www-data /var/www/html /run/nginx /var/lib/nginx

EXPOSE 80

CMD ["sh", "-c", "php-fpm -D && nginx -g 'daemon off;'"]