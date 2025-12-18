#### 1. se crea la carpeta Theory donde se guardan las tasks
#### 2. se crea la carpeta practice donde se guarda el archivo y el ejercicio a realizar.
#### 3. se crean los archivos sugueridos y se hacen pruebas, nada funciona, por lo tanto, modifique los
    #### archivos para que funcione con mysqlworkbench en local que es la forma más adecuada de ejercitar.

#### 4. se desarrolla la actividad
  #### se instala npm install jsonwebtoken bcryptjs multer nodemailer redis    
  ####  npm install multer jsonwebtoken bcryptjs nodemailer redis
  #### npm install redis-mock

´´´
  CREATE TABLE IF NOT EXISTS resenas (
  id INT PRIMARY KEY AUTO_INCREMENT,
  producto_id INT NOT NULL,
  usuario_id INT NOT NULL,
  calificacion INT CHECK (calificacion BETWEEN 1 AND 5),
  comentario TEXT,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);
´´´