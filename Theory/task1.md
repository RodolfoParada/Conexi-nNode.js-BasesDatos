Task 1: Instalación y Configuración (6 minutos)
Configuración del entorno de base de datos para desarrollo.

Instalación de MySQL
# macOS con Homebrew
brew install mysql
brew services start mysql

# Verificar instalación
mysql --version
mysql -u root -p

# Dentro de MySQL:
SHOW DATABASES;
CREATE DATABASE ttops_node_db;
USE ttops_node_db;
EXIT;
Instalación de PostgreSQL
# macOS con Homebrew
brew install postgresql
brew services start postgresql

# Crear usuario y base de datos
createuser --interactive --pwprompt ttops_user
createdb -O ttops_user ttops_node_db

# Verificar
psql -U ttops_user -d ttops_node_db
Librerías de Node.js
# Instalar dependencias
npm init -y
npm install mysql2          # Para MySQL
npm install pg              # Para PostgreSQL
npm install dotenv          # Variables de entorno