FROM php:8.3-fpm-alpine

# Instala dependências do sistema e extensões do PHP
RUN apk add --no-cache sqlite-dev \
    && docker-php-ext-install pdo pdo_sqlite pdo_mysql

WORKDIR /var/www/html

EXPOSE 9000
CMD ["php-fpm"]