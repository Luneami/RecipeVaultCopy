# Initialize php-8.4 integrated with Apache Web Server (mod_php)
FROM php:8.4-apache

RUN docker-php-ext-install mysqli pdo pdo_mysql

RUN a2enmod rewrite headers && a2dismod status

COPY apache-conf/000-default.conf \
  /etc/apache2/sites-available/000-default.conf

COPY apache-conf/php-prod.ini \
  /usr/local/etc/php/conf.d/php-prod.ini

WORKDIR /var/www/html

# Initialize application source code
COPY RecipeVault_1st/ /var/www/html

RUN chown -R root:root /var/www/html

EXPOSE 80
